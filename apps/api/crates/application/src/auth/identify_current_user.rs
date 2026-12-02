use domain::auth::{AuthPortError, Clock, CurrentUser, SessionIdentifier, SessionStore};
use domain::users::{UserRepository, UserRepositoryError};

/// Tells which user a browser acts as, from the session identifier it presents. Every
/// request that needs a user goes through it.
#[derive(Debug, Clone)]
pub struct IdentifyCurrentUser<S, U, K> {
    sessions: S,
    users: U,
    clock: K,
}

#[derive(Debug, PartialEq, Eq, thiserror::Error)]
pub enum IdentifyCurrentUserError {
    #[error(transparent)]
    Session(#[from] AuthPortError),
    #[error(transparent)]
    User(#[from] UserRepositoryError),
}

impl<S, U, K> IdentifyCurrentUser<S, U, K>
where
    S: SessionStore,
    U: UserRepository,
    K: Clock,
{
    pub fn new(sessions: S, users: U, clock: K) -> Self {
        Self {
            sessions,
            users,
            clock,
        }
    }

    /// Renews the session when it identifies a user.
    ///
    /// `None` when the identifier opens no session, or one that has expired.
    pub async fn execute(
        &self,
        identifier: &SessionIdentifier,
    ) -> Result<Option<CurrentUser>, IdentifyCurrentUserError> {
        let Some(mut session) = self.sessions.find(identifier).await? else {
            return Ok(None);
        };
        if session.record_activity(self.clock.now()).is_err() {
            // Otherwise a simultaneous request, received just before the expiry, could still
            // renew it.
            self.sessions.delete(identifier).await?;

            return Ok(None);
        }
        let Some(user) = self.users.find(session.user_id).await? else {
            return Ok(None);
        };
        self.sessions
            .renew(identifier, session.last_activity_at)
            .await?;

        Ok(Some(CurrentUser {
            id: user.id,
            first_name: user.first_name,
            last_name: user.last_name,
            role: user.role,
        }))
    }
}

#[cfg(test)]
mod tests {
    use domain::auth::Session;
    use domain::shared::UserId;
    use domain::users::{Role, User, UserAccessStatus, UserEmail};
    use time::macros::{date, time};
    use time::{OffsetDateTime, Time};
    use uuid::Uuid;

    use super::*;
    use crate::auth::fakes::{
        FakeClock, InMemorySessions, InMemoryUsers, UnavailableSessions, UnavailableUsers,
    };

    fn user(id: u128, first_name: &str, role: Role) -> User {
        User {
            id: UserId::new(Uuid::from_u128(id)),
            email: UserEmail::parse(&format!("{first_name}@example.com")).unwrap(),
            first_name: first_name.to_owned(),
            last_name: "Lovelace".to_owned(),
            role,
            access_status: UserAccessStatus::Active,
        }
    }

    fn ada_and_bob() -> InMemoryUsers {
        InMemoryUsers(vec![
            user(7, "Ada", Role::OperationsLead),
            user(8, "Bob", Role::Observer),
        ])
    }

    fn today_at(time: Time) -> OffsetDateTime {
        date!(2026 - 12 - 02).with_time(time).assume_utc()
    }

    /// The clock of the tests that are not about time.
    fn clock() -> FakeClock {
        FakeClock::at(today_at(time!(08:00)))
    }

    /// Opens a session at 08:00 for the user with this identifier.
    async fn open(sessions: &InMemorySessions, user_id: u128) -> SessionIdentifier {
        let user_id = UserId::new(Uuid::from_u128(user_id));
        let session = Session::open(user_id, today_at(time!(08:00)));

        sessions.open(&session).await.unwrap()
    }

    #[tokio::test]
    async fn a_session_identifies_the_user_it_was_opened_for() {
        let sessions = InMemorySessions::default();
        let of_bob = open(&sessions, 8).await;
        let of_ada = open(&sessions, 7).await;
        let identify = IdentifyCurrentUser::new(sessions, ada_and_bob(), clock());

        let ada = identify.execute(&of_ada).await.unwrap();
        let bob = identify.execute(&of_bob).await.unwrap();

        let expected = CurrentUser {
            id: UserId::new(Uuid::from_u128(7)),
            first_name: "Ada".to_owned(),
            last_name: "Lovelace".to_owned(),
            role: Role::OperationsLead,
        };
        assert_eq!(ada, Some(expected));
        assert_eq!(bob.unwrap().first_name, "Bob");
    }

    #[tokio::test]
    async fn an_identifier_that_opens_no_session_identifies_nobody() {
        let sessions = InMemorySessions::default();
        open(&sessions, 7).await;
        let identify = IdentifyCurrentUser::new(sessions, ada_and_bob(), clock());
        let never_issued = SessionIdentifier::new("never-issued".to_owned());

        assert_eq!(identify.execute(&never_issued).await, Ok(None));
    }

    #[tokio::test]
    async fn a_session_whose_user_does_not_exist_identifies_nobody() {
        let sessions = InMemorySessions::default();
        let of_nobody = open(&sessions, 404).await;
        let identify = IdentifyCurrentUser::new(sessions, ada_and_bob(), clock());

        assert_eq!(identify.execute(&of_nobody).await, Ok(None));
    }

    #[tokio::test]
    async fn sessions_that_cannot_be_read_are_an_error_not_a_missing_session() {
        let identify = IdentifyCurrentUser::new(UnavailableSessions, ada_and_bob(), clock());
        let identifier = SessionIdentifier::new("0".to_owned());

        let error = identify.execute(&identifier).await.unwrap_err();

        let cause = AuthPortError::Storage("sessions are down".to_owned());
        assert_eq!(error, IdentifyCurrentUserError::Session(cause));
    }

    #[tokio::test]
    async fn users_that_cannot_be_read_are_an_error_not_a_missing_user() {
        let sessions = InMemorySessions::default();
        let of_ada = open(&sessions, 7).await;
        let identify = IdentifyCurrentUser::new(sessions, UnavailableUsers, clock());

        let error = identify.execute(&of_ada).await.unwrap_err();

        let cause = UserRepositoryError("users are down".to_owned());
        assert_eq!(error, IdentifyCurrentUserError::User(cause));
    }

    /// A browser on which Ada logged in at 08:00.
    struct Browser {
        identify: IdentifyCurrentUser<InMemorySessions, InMemoryUsers, FakeClock>,
        sessions: InMemorySessions,
        clock: FakeClock,
        identifier: SessionIdentifier,
    }

    impl Browser {
        async fn of_ada() -> Self {
            let sessions = InMemorySessions::default();
            let identifier = open(&sessions, 7).await;
            let clock = clock();

            Self {
                identify: IdentifyCurrentUser::new(sessions.clone(), ada_and_bob(), clock.clone()),
                sessions,
                clock,
                identifier,
            }
        }

        /// Whether a request sent at this time is one of a logged-in user.
        async fn is_logged_in_at(&self, time: Time) -> bool {
            self.clock.set(today_at(time));
            let user = self.identify.execute(&self.identifier).await.unwrap();

            user.is_some()
        }
    }

    #[tokio::test]
    async fn a_session_expires_after_8_hours_without_activity() {
        for (time, expected) in [
            (time!(15:59:59), true),
            (time!(16:00:00), false),
            (time!(16:00:01), false),
        ] {
            let browser = Browser::of_ada().await;

            assert_eq!(browser.is_logged_in_at(time).await, expected, "{time}");
        }
    }

    #[tokio::test]
    async fn activity_keeps_a_session_open() {
        let browser = Browser::of_ada().await;

        assert!(browser.is_logged_in_at(time!(15:00)).await);
        assert!(browser.is_logged_in_at(time!(19:59)).await);
    }

    #[tokio::test]
    async fn the_8_hours_count_from_the_last_request() {
        for (time, expected) in [(time!(16:59:59), true), (time!(17:00:01), false)] {
            let browser = Browser::of_ada().await;
            browser.is_logged_in_at(time!(09:00)).await;

            assert_eq!(browser.is_logged_in_at(time).await, expected, "{time}");
        }
    }

    #[tokio::test]
    async fn a_request_renews_the_last_activity_and_not_the_login_time() {
        let browser = Browser::of_ada().await;
        browser.is_logged_in_at(time!(09:00)).await;

        browser.is_logged_in_at(time!(16:59:59)).await;

        let session = Session {
            user_id: UserId::new(Uuid::from_u128(7)),
            logged_in_at: today_at(time!(08:00)),
            last_activity_at: today_at(time!(16:59:59)),
        };
        assert_eq!(browser.sessions.opened(), [session]);
    }

    #[tokio::test]
    async fn a_request_that_identifies_nobody_does_not_renew_the_session() {
        let sessions = InMemorySessions::default();
        let of_nobody = open(&sessions, 404).await;
        let before = sessions.opened();
        let clock = FakeClock::at(today_at(time!(09:00)));
        let identify = IdentifyCurrentUser::new(sessions.clone(), ada_and_bob(), clock);

        assert_eq!(identify.execute(&of_nobody).await, Ok(None));
        assert_eq!(sessions.opened(), before);
    }

    #[tokio::test]
    async fn a_session_expires_12_hours_after_the_login_even_when_it_is_used() {
        for (time, expected) in [
            (time!(19:59:59), true),
            (time!(20:00:00), false),
            (time!(20:00:01), false),
        ] {
            let browser = Browser::of_ada().await;
            for hour in 8..20 {
                for minute in [0, 10, 20, 30, 40, 50] {
                    let used_at = Time::from_hms(hour, minute, 0).unwrap();
                    assert!(browser.is_logged_in_at(used_at).await, "{used_at}");
                }
            }

            assert_eq!(browser.is_logged_in_at(time).await, expected, "{time}");
        }
    }

    #[tokio::test]
    async fn an_expired_session_never_comes_back() {
        let browser = Browser::of_ada().await;
        assert!(!browser.is_logged_in_at(time!(16:00:01)).await);

        // The renewal of a request received just before the expiry, written late.
        browser
            .sessions
            .renew(&browser.identifier, today_at(time!(15:59:59)))
            .await
            .unwrap();

        for time in [time!(16:00:02), time!(16:10), time!(19:00)] {
            assert!(!browser.is_logged_in_at(time).await, "{time}");
        }
        assert!(browser.sessions.opened().is_empty());
    }

    #[tokio::test]
    async fn the_expiry_of_one_browser_does_not_touch_the_other() {
        let browser_a = Browser::of_ada().await;
        let browser_b = Browser {
            identifier: open(&browser_a.sessions, 7).await,
            identify: browser_a.identify.clone(),
            sessions: browser_a.sessions.clone(),
            clock: browser_a.clock.clone(),
        };
        assert!(browser_b.is_logged_in_at(time!(15:00)).await);

        assert!(!browser_a.is_logged_in_at(time!(16:00:01)).await);

        assert!(browser_b.is_logged_in_at(time!(16:00:02)).await);
    }
}
