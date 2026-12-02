use std::fmt;
use std::future::Future;

use crate::auth::AuthPortError;
use crate::shared::UserId;

/// An authenticated session: a browser acts as this user.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Session {
    pub user_id: UserId,
}

/// The secret that stands for a session: whoever presents it acts as its user. It exists
/// only in the cookie of the browser. `Debug` hides it.
#[derive(Clone, PartialEq, Eq)]
pub struct SessionIdentifier(String);

impl SessionIdentifier {
    /// Takes any text, issued by Portflow or not: the store says whether it opens a session.
    pub fn new(value: String) -> Self {
        Self(value)
    }

    /// The text of the identifier, to set the cookie or to look the session up.
    pub fn expose(&self) -> &str {
        &self.0
    }
}

impl fmt::Debug for SessionIdentifier {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        formatter.write_str("SessionIdentifier(hidden)")
    }
}

/// Where the sessions are kept (ADR 0006). A port: `infrastructure` implements it with
/// PostgreSQL.
pub trait SessionStore {
    /// Keeps a session under a new random identifier, and returns that identifier: the
    /// store cannot give it again.
    fn open(
        &self,
        session: &Session,
    ) -> impl Future<Output = Result<SessionIdentifier, AuthPortError>> + Send;

    fn find(
        &self,
        identifier: &SessionIdentifier,
    ) -> impl Future<Output = Result<Option<Session>, AuthPortError>> + Send;
}
