use domain::auth::{AuthPortError, CurrentUser, SessionIdentifier, SessionStore};
use domain::users::{UserRepository, UserRepositoryError};

/// Tells which user a browser acts as, from the session identifier it presents. Every
/// request that needs a user goes through it.
#[derive(Debug, Clone)]
pub struct IdentifyCurrentUser<S, U> {
    sessions: S,
    users: U,
}

#[derive(Debug, PartialEq, Eq, thiserror::Error)]
pub enum IdentifyCurrentUserError {
    #[error(transparent)]
    Session(#[from] AuthPortError),
    #[error(transparent)]
    User(#[from] UserRepositoryError),
}

impl<S, U> IdentifyCurrentUser<S, U>
where
    S: SessionStore,
    U: UserRepository,
{
    pub fn new(sessions: S, users: U) -> Self {
        Self { sessions, users }
    }

    /// `None` when the identifier opens no session.
    pub async fn execute(
        &self,
        identifier: &SessionIdentifier,
    ) -> Result<Option<CurrentUser>, IdentifyCurrentUserError> {
        let Some(session) = self.sessions.find(identifier).await? else {
            return Ok(None);
        };
        let user = self.users.find(session.user_id).await?;

        Ok(user.map(|user| CurrentUser {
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
    use time::macros::datetime;
    use uuid::Uuid;

    use super::*;
    use crate::auth::fakes::{
        InMemorySessions, InMemoryUsers, UnavailableSessions, UnavailableUsers,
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

    /// Opens a session for the user with this identifier.
    async fn open(sessions: &InMemorySessions, user_id: u128) -> SessionIdentifier {
        let user_id = UserId::new(Uuid::from_u128(user_id));
        let session = Session::open(user_id, datetime!(2026-12-02 08:00:00 UTC));

        sessions.open(&session).await.unwrap()
    }

    #[tokio::test]
    async fn a_session_identifies_the_user_it_was_opened_for() {
        let sessions = InMemorySessions::default();
        let of_bob = open(&sessions, 8).await;
        let of_ada = open(&sessions, 7).await;
        let identify = IdentifyCurrentUser::new(sessions, ada_and_bob());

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
        let identify = IdentifyCurrentUser::new(sessions, ada_and_bob());
        let never_issued = SessionIdentifier::new("never-issued".to_owned());

        assert_eq!(identify.execute(&never_issued).await, Ok(None));
    }

    #[tokio::test]
    async fn a_session_whose_user_does_not_exist_identifies_nobody() {
        let sessions = InMemorySessions::default();
        let of_nobody = open(&sessions, 404).await;
        let identify = IdentifyCurrentUser::new(sessions, ada_and_bob());

        assert_eq!(identify.execute(&of_nobody).await, Ok(None));
    }

    #[tokio::test]
    async fn sessions_that_cannot_be_read_are_an_error_not_a_missing_session() {
        let identify = IdentifyCurrentUser::new(UnavailableSessions, ada_and_bob());
        let identifier = SessionIdentifier::new("0".to_owned());

        let error = identify.execute(&identifier).await.unwrap_err();

        let cause = AuthPortError::Storage("sessions are down".to_owned());
        assert_eq!(error, IdentifyCurrentUserError::Session(cause));
    }

    #[tokio::test]
    async fn users_that_cannot_be_read_are_an_error_not_a_missing_user() {
        let sessions = InMemorySessions::default();
        let of_ada = open(&sessions, 7).await;
        let identify = IdentifyCurrentUser::new(sessions, UnavailableUsers);

        let error = identify.execute(&of_ada).await.unwrap_err();

        let cause = UserRepositoryError("users are down".to_owned());
        assert_eq!(error, IdentifyCurrentUserError::User(cause));
    }
}
