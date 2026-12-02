use crate::users::{Role, UserAccessStatus, UserIdentity};

/// A user that is not stored yet: PostgreSQL gives them their user identifier.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct NewUser {
    pub identity: UserIdentity,
    pub role: Role,
    pub access_status: UserAccessStatus,
}
