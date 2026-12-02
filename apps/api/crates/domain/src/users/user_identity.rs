use crate::users::UserEmail;

/// What identifies a user, for Portflow and for the other users.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct UserIdentity {
    pub email: UserEmail,
    pub first_name: String,
    pub last_name: String,
}
