//! Creating the operating organization and its first user.

mod create_operating_organization;
#[cfg(test)]
mod fakes;

pub use create_operating_organization::{
    CreateOperatingOrganization, CreateOperatingOrganizationError, DifferentValue,
    FirstOrganizationAdmin, OperatingOrganizationCreation,
};
