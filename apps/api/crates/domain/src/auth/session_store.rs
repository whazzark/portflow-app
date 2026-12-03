use std::future::Future;

use chrono::{DateTime, Utc};

use crate::auth::{AuthPortError, Session, SessionIdentifier};

/// Where the sessions are kept (ADR 0006). A port: `infrastructure` implements it with
/// PostgreSQL.
pub trait SessionStore {
    /// Keeps a session under a new random identifier, and returns that identifier: the
    /// store cannot give it again.
    ///
    /// The session it replaces, if any, is deleted with it: when one of the two fails, neither
    /// is done. Replacing a session that does not exist is not an error.
    fn open(
        &self,
        session: &Session,
        replaced: Option<&SessionIdentifier>,
    ) -> impl Future<Output = Result<SessionIdentifier, AuthPortError>> + Send;

    fn find(
        &self,
        identifier: &SessionIdentifier,
    ) -> impl Future<Output = Result<Option<Session>, AuthPortError>> + Send;

    /// Changes the last activity of a session, and nothing else. It only moves forwards: a
    /// later activity, written meanwhile by a simultaneous request, is kept. A session that was
    /// deleted meanwhile stays deleted. Neither is an error.
    fn renew(
        &self,
        identifier: &SessionIdentifier,
        last_activity_at: DateTime<Utc>,
    ) -> impl Future<Output = Result<(), AuthPortError>> + Send;

    /// Ends for good a session whose last activity is not later than this one. A session that
    /// was used since stays open, and one that does not exist is not an error.
    fn delete_if_unused_since(
        &self,
        identifier: &SessionIdentifier,
        last_activity_at: DateTime<Utc>,
    ) -> impl Future<Output = Result<(), AuthPortError>> + Send;
}
