use crate::users::{Role, UserAccessStatus, UserEmail};

/// A user that is not stored yet: PostgreSQL gives them their user identifier.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct NewUser {
    pub email: UserEmail,
    pub first_name: String,
    pub last_name: String,
    pub role: Role,
    pub access_status: UserAccessStatus,
}
