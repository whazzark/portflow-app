use std::future::Future;

use crate::auth::PasswordHash;
use crate::users::{NewUser, UserIdentity};

/// What creating the first organization admin needs of the stored users. A port:
/// `infrastructure` implements it with PostgreSQL.
pub trait OrganizationAdminRepository {
    /// The identity of every organization admin, whatever their user access status.
    fn find_identities(
        &self,
    ) -> impl Future<Output = Result<Vec<UserIdentity>, OrganizationAdminRepositoryError>> + Send;

    /// Creates a user with their password, unless an organization admin exists. The check
    /// and the writing are one operation: it does everything or nothing, and of two
    /// simultaneous calls that create an organization admin, one gets `AlreadyExists`.
    fn create_first(
        &self,
        admin: &NewUser,
        password_hash: &PasswordHash,
    ) -> impl Future<Output = Result<(), OrganizationAdminRepositoryError>> + Send;
}

#[derive(Debug, Clone, PartialEq, Eq, thiserror::Error)]
pub enum OrganizationAdminRepositoryError {
    #[error("an organization admin already exists")]
    AlreadyExists,
    #[error("another user has this user email")]
    UserEmailTaken,
    /// A technical reason, with the message of its cause for the logs.
    #[error("cannot read or write the organization admins: {0}")]
    Storage(String),
}
