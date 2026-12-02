//! The ports of the use cases, in memory.
#![allow(clippy::unwrap_used)]

use std::sync::{Arc, Mutex};

use domain::auth::{AuthPortError, Password, PasswordHash, PasswordHasher};
use domain::users::{
    NewUser, OperatingOrganization, OperatingOrganizationRepository,
    OperatingOrganizationRepositoryError,
};

use crate::auth::fakes::hash_of;

/// What the creation of an operating organization wrote.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Creation {
    pub organization: OperatingOrganization,
    pub admin: NewUser,
    pub password_hash: PasswordHash,
}

/// The storage of the operating organization and of its first organization admin.
#[derive(Clone, Default)]
pub struct InMemoryOrganization {
    creation: Arc<Mutex<Option<Creation>>>,
}

impl InMemoryOrganization {
    pub fn creation(&self) -> Option<Creation> {
        self.creation.lock().unwrap().clone()
    }
}

impl OperatingOrganizationRepository for InMemoryOrganization {
    async fn find_first(
        &self,
    ) -> Result<Option<OperatingOrganization>, OperatingOrganizationRepositoryError> {
        Ok(self.creation().map(|creation| creation.organization))
    }

    async fn create_first(
        &self,
        organization: &OperatingOrganization,
        admin: &NewUser,
        password_hash: &PasswordHash,
    ) -> Result<(), OperatingOrganizationRepositoryError> {
        let mut creation = self.creation.lock().unwrap();
        if creation.is_some() {
            return Err(OperatingOrganizationRepositoryError::AlreadyExists);
        }

        *creation = Some(Creation {
            organization: organization.clone(),
            admin: admin.clone(),
            password_hash: password_hash.clone(),
        });

        Ok(())
    }
}

/// Hashes a password without computing anything.
pub struct InstantHasher;

impl PasswordHasher for InstantHasher {
    async fn hash(&self, password: &Password) -> Result<PasswordHash, AuthPortError> {
        Ok(hash_of(password.expose()))
    }
}
