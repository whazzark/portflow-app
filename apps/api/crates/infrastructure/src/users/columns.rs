//! The values of the columns `role` and `access_status` of the table `users`, as the
//! domain names them. The migration checks that the table holds no other value.

use domain::users::{Role, UserAccessStatus};

/// A column holds a text that the code does not know.
#[derive(Debug, thiserror::Error)]
#[error("the column {column} holds a value the code does not know")]
pub struct UnknownValue {
    column: &'static str,
}

pub fn role(text: &str) -> Result<Role, UnknownValue> {
    match text {
        "organization_admin" => Ok(Role::OrganizationAdmin),
        "operations_admin" => Ok(Role::OperationsAdmin),
        "operations_lead" => Ok(Role::OperationsLead),
        "observer" => Ok(Role::Observer),
        _ => Err(UnknownValue { column: "role" }),
    }
}

pub fn access_status(text: &str) -> Result<UserAccessStatus, UnknownValue> {
    match text {
        "pending" => Ok(UserAccessStatus::Pending),
        "active" => Ok(UserAccessStatus::Active),
        "deactivated" => Ok(UserAccessStatus::Deactivated),
        "cancelled" => Ok(UserAccessStatus::Cancelled),
        _ => Err(UnknownValue {
            column: "access_status",
        }),
    }
}

pub fn role_text(role: Role) -> &'static str {
    match role {
        Role::OrganizationAdmin => "organization_admin",
        Role::OperationsAdmin => "operations_admin",
        Role::OperationsLead => "operations_lead",
        Role::Observer => "observer",
    }
}

pub fn access_status_text(access_status: UserAccessStatus) -> &'static str {
    match access_status {
        UserAccessStatus::Pending => "pending",
        UserAccessStatus::Active => "active",
        UserAccessStatus::Deactivated => "deactivated",
        UserAccessStatus::Cancelled => "cancelled",
    }
}
