use crate::shared::UserId;
use crate::users::{Role, UserAccessStatus, UserEmail};

/// A user of Portflow. Their password belongs to the `auth` context.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct User {
    pub id: UserId,
    pub email: UserEmail,
    pub first_name: String,
    pub last_name: String,
    pub role: Role,
    pub access_status: UserAccessStatus,
}
