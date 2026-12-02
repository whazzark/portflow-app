use std::future::Future;

use crate::auth::PasswordHash;
use crate::users::{NewUser, OperatingOrganization};

/// Where the operating organizations are kept. A port: `infrastructure` implements it with
/// PostgreSQL.
pub trait OperatingOrganizationRepository {
    /// The operating organization that was created first, or `None` when there is none.
    fn find_first(
        &self,
    ) -> impl Future<
        Output = Result<Option<OperatingOrganization>, OperatingOrganizationRepositoryError>,
    > + Send;

    /// Creates the first operating organization with its site, its first organization
    /// admin and their password: everything, or nothing when it returns an error.
    fn create_first(
        &self,
        organization: &OperatingOrganization,
        admin: &NewUser,
        password_hash: &PasswordHash,
    ) -> impl Future<Output = Result<(), OperatingOrganizationRepositoryError>> + Send;
}

/// None of these messages carries a name, a user email or a password.
#[derive(Debug, Clone, PartialEq, Eq, thiserror::Error)]
pub enum OperatingOrganizationRepositoryError {
    #[error("an operating organization already exists: nothing was created")]
    AlreadyExists,
    #[error("a user already has the user email of the organization admin: nothing was created")]
    UserEmailTaken,
    /// A technical reason, with the message of its cause for the logs.
    #[error("cannot read or write the operating organizations: {0}")]
    Storage(String),
}
