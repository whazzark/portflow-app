use domain::auth::{
    AuthPortError, Clock, CredentialsRepository, Password, PasswordError, PasswordVerifier,
    Session, SessionIdentifier, SessionStore,
};
use domain::shared::UserId;
use domain::users::{UserAccessStatus, UserEmail, UserEmailError};

/// A login: an active user presents their user email and their password, and gets an
/// authenticated session.
#[derive(Debug, Clone)]
pub struct LogIn<C, P, S, K> {
    credentials: C,
    passwords: P,
    sessions: S,
    clock: K,
}

/// A login that succeeded. The identifier opens the session: it goes to the browser only.
#[derive(Debug, PartialEq, Eq)]
pub struct LoggedIn {
    pub user_id: UserId,
    pub session_identifier: SessionIdentifier,
}

#[derive(Debug, PartialEq, Eq, thiserror::Error)]
pub enum LogInError {
    /// Nothing was checked: the request itself is wrong.
    #[error("the credentials are malformed")]
    Malformed(Vec<MalformedField>),
    /// Nothing was checked, so it is not a failed login, though its outcome is the same.
    #[error("the user email or the password is too long")]
    TooLong,
    /// The credentials were checked and refused.
    #[error("the login failed")]
    Failed(FailedLogin),
    #[error(transparent)]
    Unexpected(#[from] AuthPortError),
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum MalformedField {
    EmailMissing,
    EmailInvalid,
    PasswordMissing,
}

/// The internal reason of a failed login. It goes to the security logs, never to the
/// response, which is the same for all of them.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum FailedLogin {
    UnknownEmail,
    WrongPassword(UserId),
    UserNotActive(UserId),
}

impl<C, P, S, K> LogIn<C, P, S, K>
where
    C: CredentialsRepository,
    P: PasswordVerifier,
    S: SessionStore,
    K: Clock,
{
    pub fn new(credentials: C, passwords: P, sessions: S, clock: K) -> Self {
        Self {
            credentials,
            passwords,
            sessions,
            clock,
        }
    }

    /// Takes the credentials as they were typed. Every login whose credentials are
    /// checked costs exactly one verification of a hash, so that the response time does
    /// not say whether the user exists or is active.
    ///
    /// `previous` is what the browser presents as its session, if anything. A login that
    /// succeeds deletes that session, whoever it belongs to; another one leaves it as it is.
    pub async fn execute(
        &self,
        email: &str,
        password: String,
        previous: Option<&SessionIdentifier>,
    ) -> Result<LoggedIn, LogInError> {
        let (email, password) = read_credentials(email, password)?;

        let user_id = self.check(&email, &password).await?;
        let session = Session::open(user_id, self.clock.now());
        let session_identifier = self.sessions.open(&session).await?;
        // Last, so that the browser keeps its session when anything before fails.
        if let Some(previous) = previous {
            self.sessions.delete(previous).await?;
        }

        Ok(LoggedIn {
            user_id,
            session_identifier,
        })
    }

    async fn check(&self, email: &UserEmail, password: &Password) -> Result<UserId, LogInError> {
        let credentials = self.credentials.find_by_user_email(email).await?;

        let stored_hash = credentials
            .as_ref()
            .and_then(|credentials| credentials.password_hash.clone());
        let has_a_password = stored_hash.is_some();
        let hash = match stored_hash {
            Some(hash) => hash,
            None => self.passwords.dummy_hash()?,
        };
        // Before anything that depends on the user, and never skipped.
        let matches = self.passwords.matches(password, &hash).await?;

        let Some(credentials) = credentials else {
            return Err(LogInError::Failed(FailedLogin::UnknownEmail));
        };
        let user_id = credentials.user_id;
        if !has_a_password || !matches {
            return Err(LogInError::Failed(FailedLogin::WrongPassword(user_id)));
        }
        if credentials.access_status != UserAccessStatus::Active {
            return Err(LogInError::Failed(FailedLogin::UserNotActive(user_id)));
        }

        Ok(user_id)
    }
}

/// Reads both credentials before refusing, so that the refusal names every malformed field.
/// A malformed field prevails over an over-long one.
fn read_credentials(email: &str, password: String) -> Result<(UserEmail, Password), LogInError> {
    let email = UserEmail::parse(email);
    let password = Password::new(password);

    let mut malformed = Vec::new();
    match email {
        Err(UserEmailError::Empty) => malformed.push(MalformedField::EmailMissing),
        Err(UserEmailError::Malformed) => malformed.push(MalformedField::EmailInvalid),
        Err(UserEmailError::TooLong) | Ok(_) => {}
    }
    if password == Err(PasswordError::Empty) {
        malformed.push(MalformedField::PasswordMissing);
    }
    if !malformed.is_empty() {
        return Err(LogInError::Malformed(malformed));
    }

    match (email, password) {
        (Ok(email), Ok(password)) => Ok((email, password)),
        _ => Err(LogInError::TooLong),
    }
}

#[cfg(test)]
mod tests {
    use chrono::{DateTime, Utc};
    use domain::auth::Credentials;
    use domain::users::UserAccessStatus;
    use uuid::Uuid;

    use super::*;
    use crate::auth::fakes::{
        FakeClock, InMemoryCredentials, InMemorySessions, RecordingVerifier, dummy_hash, hash_of,
    };

    const ADA: Uuid = Uuid::from_u128(7);

    fn login_time() -> DateTime<Utc> {
        "2026-12-02T08:00:00Z".parse().unwrap()
    }

    /// The use case with Ada, whose password is `correct-horse`, at 08:00, and what it did.
    struct Scenario {
        log_in: LogIn<InMemoryCredentials, RecordingVerifier, InMemorySessions, FakeClock>,
        verifier: RecordingVerifier,
        sessions: InMemorySessions,
    }

    impl Scenario {
        fn with_ada(access_status: UserAccessStatus) -> Self {
            let credentials = InMemoryCredentials {
                email: "ada@example.com",
                credentials: Credentials {
                    user_id: UserId::new(ADA),
                    access_status,
                    password_hash: Some(hash_of("correct-horse")),
                },
            };
            let verifier = RecordingVerifier::default();
            let sessions = InMemorySessions::default();

            Self {
                log_in: LogIn::new(
                    credentials,
                    verifier.clone(),
                    sessions.clone(),
                    FakeClock::at(login_time()),
                ),
                verifier,
                sessions,
            }
        }

        async fn submit(&self, email: &str, password: &str) -> Result<LoggedIn, LogInError> {
            self.log_in.execute(email, password.to_owned(), None).await
        }

        /// Opens a session for Ada at 07:00, as if an earlier login had.
        async fn open_earlier_session(&self) -> OpenedSession {
            let opened_at = "2026-12-02T07:00:00Z".parse().unwrap();
            let session = Session::open(UserId::new(ADA), opened_at);
            let identifier = self.sessions.open(&session).await.unwrap();

            OpenedSession {
                identifier,
                session,
            }
        }

        async fn find(&self, identifier: &SessionIdentifier) -> Option<Session> {
            self.sessions.find(identifier).await.unwrap()
        }
    }

    /// A session of the store, with the identifier that its browser presents.
    struct OpenedSession {
        identifier: SessionIdentifier,
        session: Session,
    }

    #[tokio::test]
    async fn an_active_user_with_their_password_gets_a_session_that_starts_at_their_login() {
        let scenario = Scenario::with_ada(UserAccessStatus::Active);

        let logged_in = scenario
            .submit("  Ada@Example.COM ", "correct-horse")
            .await
            .unwrap();

        let ada = UserId::new(ADA);
        assert_eq!(logged_in.user_id, ada);
        let session = Session {
            user_id: ada,
            logged_in_at: login_time(),
            last_activity_at: login_time(),
        };
        assert_eq!(scenario.sessions.opened(), [session]);
    }

    #[tokio::test]
    async fn a_wrong_password_is_a_failed_login() {
        let scenario = Scenario::with_ada(UserAccessStatus::Active);

        let error = scenario.submit("ada@example.com", "wrong").await;

        let reason = FailedLogin::WrongPassword(UserId::new(ADA));
        assert_eq!(error, Err(LogInError::Failed(reason)));
        assert!(scenario.sessions.opened().is_empty());
    }

    #[tokio::test]
    async fn the_password_is_compared_exactly_as_typed() {
        let scenario = Scenario::with_ada(UserAccessStatus::Active);

        for typed in ["Correct-Horse", " correct-horse", "correct-horse "] {
            let error = scenario.submit("ada@example.com", typed).await;

            let reason = FailedLogin::WrongPassword(UserId::new(ADA));
            assert_eq!(error, Err(LogInError::Failed(reason)), "{typed:?}");
        }
    }

    #[tokio::test]
    async fn an_unknown_email_costs_one_verification_of_the_dummy_hash() {
        let scenario = Scenario::with_ada(UserAccessStatus::Active);

        let error = scenario.submit("nobody@example.com", "any").await;

        let expected = Err(LogInError::Failed(FailedLogin::UnknownEmail));
        assert_eq!(error, expected);
        assert_eq!(scenario.verifier.verified(), [dummy_hash()]);
    }

    /// The fake accepts the password `nothing` for the dummy hash.
    #[tokio::test]
    async fn the_password_of_the_dummy_hash_opens_nothing() {
        let scenario = Scenario::with_ada(UserAccessStatus::Active);

        let error = scenario.submit("nobody@example.com", "nothing").await;

        let expected = Err(LogInError::Failed(FailedLogin::UnknownEmail));
        assert_eq!(error, expected);
        assert!(scenario.sessions.opened().is_empty());
    }

    #[tokio::test]
    async fn a_user_without_a_password_costs_one_verification_and_gets_no_session() {
        let mut scenario = Scenario::with_ada(UserAccessStatus::Active);
        let credentials = InMemoryCredentials {
            email: "ada@example.com",
            credentials: Credentials {
                user_id: UserId::new(ADA),
                access_status: UserAccessStatus::Active,
                password_hash: None,
            },
        };
        scenario.log_in = LogIn::new(
            credentials,
            scenario.verifier.clone(),
            scenario.sessions.clone(),
            FakeClock::at(login_time()),
        );

        let error = scenario.submit("ada@example.com", "nothing").await;

        let reason = FailedLogin::WrongPassword(UserId::new(ADA));
        assert_eq!(error, Err(LogInError::Failed(reason)));
        assert_eq!(scenario.verifier.verified(), [dummy_hash()]);
        assert!(scenario.sessions.opened().is_empty());
    }

    #[tokio::test]
    async fn a_user_who_is_not_active_is_refused_after_the_verification_of_their_password() {
        for access_status in [
            UserAccessStatus::Pending,
            UserAccessStatus::Deactivated,
            UserAccessStatus::Cancelled,
        ] {
            let scenario = Scenario::with_ada(access_status);

            let error = scenario.submit("ada@example.com", "correct-horse").await;

            let reason = FailedLogin::UserNotActive(UserId::new(ADA));
            assert_eq!(error, Err(LogInError::Failed(reason)), "{access_status:?}");
            assert_eq!(scenario.verifier.verified(), [hash_of("correct-horse")]);
            assert!(scenario.sessions.opened().is_empty());
        }
    }

    #[tokio::test]
    async fn an_over_long_email_or_password_is_refused_without_a_verification() {
        let scenario = Scenario::with_ada(UserAccessStatus::Active);
        let long_email = format!("{}@example.com", "a".repeat(243));
        let long_password = "a".repeat(1025);

        for (email, password) in [
            (long_email.as_str(), "correct-horse"),
            ("ada@example.com", long_password.as_str()),
        ] {
            let error = scenario.submit(email, password).await;

            assert_eq!(error, Err(LogInError::TooLong));
        }

        assert!(scenario.verifier.verified().is_empty());
        assert!(scenario.sessions.opened().is_empty());
    }

    #[tokio::test]
    async fn malformed_credentials_are_refused_field_by_field_without_a_verification() {
        let scenario = Scenario::with_ada(UserAccessStatus::Active);
        let long_email = "a".repeat(255);

        for (email, password, fields) in [
            ("", "any", vec![MalformedField::EmailMissing]),
            ("ada.example.com", "any", vec![MalformedField::EmailInvalid]),
            ("ada@example.com", "", vec![MalformedField::PasswordMissing]),
            (&long_email, "", vec![MalformedField::PasswordMissing]),
            (
                "ada @example.com",
                "",
                vec![
                    MalformedField::EmailInvalid,
                    MalformedField::PasswordMissing,
                ],
            ),
        ] {
            let error = scenario.submit(email, password).await;

            assert_eq!(error, Err(LogInError::Malformed(fields)));
        }

        assert!(scenario.verifier.verified().is_empty());
    }

    #[tokio::test]
    async fn a_login_replaces_the_session_of_the_browser_and_no_other() {
        let scenario = Scenario::with_ada(UserAccessStatus::Active);
        let previous = scenario.open_earlier_session().await;
        let other_browser = scenario.open_earlier_session().await;

        let logged_in = scenario
            .log_in
            .execute(
                "ada@example.com",
                "correct-horse".to_owned(),
                Some(&previous.identifier),
            )
            .await
            .unwrap();

        assert_eq!(scenario.find(&previous.identifier).await, None);
        assert_eq!(
            scenario.find(&other_browser.identifier).await,
            Some(other_browser.session)
        );
        let new = scenario.find(&logged_in.session_identifier).await;
        assert_eq!(new, Some(Session::open(UserId::new(ADA), login_time())));
    }

    #[tokio::test]
    async fn a_login_that_does_not_succeed_keeps_the_session_of_the_browser() {
        let long_password = "a".repeat(1025);

        for (access_status, email, password) in [
            (UserAccessStatus::Active, "ada@example.com", "wrong"),
            (UserAccessStatus::Active, "nobody@example.com", "any"),
            (
                UserAccessStatus::Deactivated,
                "ada@example.com",
                "correct-horse",
            ),
            (UserAccessStatus::Active, "ada@example.com", ""),
            (
                UserAccessStatus::Active,
                "ada@example.com",
                long_password.as_str(),
            ),
        ] {
            let scenario = Scenario::with_ada(access_status);
            let previous = scenario.open_earlier_session().await;

            let refused = scenario
                .log_in
                .execute(email, password.to_owned(), Some(&previous.identifier))
                .await;

            assert!(refused.is_err(), "{email} {access_status:?}");
            assert_eq!(scenario.sessions.opened(), [previous.session]);
        }
    }
}
