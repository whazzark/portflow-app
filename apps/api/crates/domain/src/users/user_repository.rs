use std::future::Future;

use crate::shared::UserId;
use crate::users::{User, UserEmail};

/// Where the users are kept. A port: `infrastructure` implements it with PostgreSQL.
pub trait UserRepository {
    fn find(
        &self,
        id: UserId,
    ) -> impl Future<Output = Result<Option<User>, UserRepositoryError>> + Send;

    fn find_by_email(
        &self,
        email: &UserEmail,
    ) -> impl Future<Output = Result<Option<User>, UserRepositoryError>> + Send;
}

/// The users cannot be read. It carries the message of the cause for the logs, not the
/// cause itself, which is technical.
#[derive(Debug, Clone, PartialEq, Eq, thiserror::Error)]
#[error("cannot read the users: {0}")]
pub struct UserRepositoryError(pub String);
