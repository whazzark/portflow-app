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
