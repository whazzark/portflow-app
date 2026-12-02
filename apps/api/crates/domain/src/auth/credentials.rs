use crate::auth::PasswordHash;
use crate::shared::UserId;
use crate::users::UserAccessStatus;

/// What a login checks of a user.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Credentials {
    pub user_id: UserId,
    /// Owned by the `users` context, only read here.
    pub access_status: UserAccessStatus,
    /// `None` when the user has not chosen a password yet.
    pub password_hash: Option<PasswordHash>,
}
