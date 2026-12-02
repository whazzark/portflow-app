//! Creating the first user of Portflow, who invites the others.

mod create_first_organization_admin;
#[cfg(test)]
mod fakes;

pub use create_first_organization_admin::{
    CreateFirstOrganizationAdmin, CreateFirstOrganizationAdminError, FirstOrganizationAdmin,
};
