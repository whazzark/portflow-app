use domain::auth::CurrentUser;
use domain::users::Role;
use serde::{Deserialize, Serialize};
use utoipa::ToSchema;

/// The credentials of a login.
// It has no `Debug` on purpose: it holds a password. A missing field is read as `None`, so
// that it is refused with the validation code like an empty one, not by the JSON reader.
#[derive(Deserialize, ToSchema)]
pub struct LoginRequest {
    /// The user email, in any case, with or without spaces around it.
    #[schema(value_type = String, required = true, example = "name@example.com")]
    pub email: Option<String>,
    /// The password, exactly as typed.
    #[schema(value_type = String, required = true, format = Password)]
    pub password: Option<String>,
}

/// The session representation: who is logged in.
#[derive(Debug, Serialize, ToSchema)]
pub struct SessionResponse {
    pub first_name: String,
    pub last_name: String,
    pub role: RoleDto,
}

#[derive(Debug, Serialize, ToSchema)]
#[schema(as = Role)]
#[serde(rename_all = "snake_case")]
pub enum RoleDto {
    OrganizationAdmin,
    OperationsAdmin,
    OperationsLead,
    Observer,
}

impl From<CurrentUser> for SessionResponse {
    fn from(user: CurrentUser) -> Self {
        Self {
            first_name: user.first_name,
            last_name: user.last_name,
            role: user.role.into(),
        }
    }
}

impl From<Role> for RoleDto {
    fn from(role: Role) -> Self {
        match role {
            Role::OrganizationAdmin => Self::OrganizationAdmin,
            Role::OperationsAdmin => Self::OperationsAdmin,
            Role::OperationsLead => Self::OperationsLead,
            Role::Observer => Self::Observer,
        }
    }
}
