use std::future::Future;

use crate::auth::{AuthPortError, Session, SessionIdentifier};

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
