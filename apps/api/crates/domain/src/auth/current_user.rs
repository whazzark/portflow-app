use crate::shared::UserId;
use crate::users::Role;

/// The user a browser acts as, while its session is open.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct CurrentUser {
    pub id: UserId,
    pub first_name: String,
    pub last_name: String,
    pub role: Role,
}
