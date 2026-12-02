use std::future::Future;

use crate::auth::{AuthPortError, PasswordHash};
use crate::shared::UserId;
use crate::users::{UserAccessStatus, UserEmail};

/// What a login checks of a user.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Credentials {
    pub user_id: UserId,
    /// Owned by the `users` context, only read here.
    pub access_status: UserAccessStatus,
    /// `None` when the user has not chosen a password yet.
    pub password_hash: Option<PasswordHash>,
}

/// Where the credentials are kept. A port: `infrastructure` implements it with PostgreSQL.
pub trait CredentialsRepository {
    fn find_by_user_email(
        &self,
        email: &UserEmail,
    ) -> impl Future<Output = Result<Option<Credentials>, AuthPortError>> + Send;
}
