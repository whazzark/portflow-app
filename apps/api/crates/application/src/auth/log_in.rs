#[cfg(test)]
mod tests {
    use domain::auth::Credentials;
    use domain::users::UserAccessStatus;

    use super::*;
    use crate::auth::fakes::{
        DUMMY_HASH, InMemoryCredentials, InMemorySessions, RecordingVerifier, hash_of,
    };

    const ADA: i64 = 7;

    /// The use case with Ada, whose password is `correct-horse`, and what it did.
    struct Scenario {
        log_in: LogIn<InMemoryCredentials, RecordingVerifier, InMemorySessions>,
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
                log_in: LogIn::new(credentials, verifier.clone(), sessions.clone()),
                verifier,
                sessions,
            }
        }

        async fn submit(&self, email: &str, password: &str) -> Result<LoggedIn, LogInError> {
            self.log_in.execute(email, password.to_owned()).await
        }
    }

    #[tokio::test]
    async fn an_active_user_with_their_password_gets_a_session() {
        let scenario = Scenario::with_ada(UserAccessStatus::Active);

        let logged_in = scenario
            .submit("  Ada@Example.COM ", "correct-horse")
            .await
            .unwrap();

        let ada = UserId::new(ADA);
        assert_eq!(logged_in.user_id, ada);
        assert_eq!(scenario.sessions.opened(), [Session { user_id: ada }]);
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
        assert_eq!(scenario.verifier.verified(), [DUMMY_HASH]);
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
        );

        let error = scenario.submit("ada@example.com", "nothing").await;

        let reason = FailedLogin::WrongPassword(UserId::new(ADA));
        assert_eq!(error, Err(LogInError::Failed(reason)));
        assert_eq!(scenario.verifier.verified(), [DUMMY_HASH]);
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
            let verified = [hash_of("correct-horse").expose().to_owned()];
            assert_eq!(scenario.verifier.verified(), verified);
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
}
