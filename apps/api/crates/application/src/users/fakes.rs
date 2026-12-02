//! The ports of the use cases, in memory.
#![allow(clippy::unwrap_used)]

use std::sync::{Arc, Mutex};

use domain::auth::{AuthPortError, Password, PasswordHash, PasswordHasher};
use domain::shared::UserId;
use domain::users::{
    NewUser, OperatingOrganization, OperatingOrganizationRepository,
    OperatingOrganizationRepositoryError, User, UserEmail, UserRepository, UserRepositoryError,
};
use uuid::Uuid;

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

    fn admin(&self) -> Option<User> {
        self.creation().map(|Creation { admin, .. }| User {
            id: UserId::new(Uuid::from_u128(1)),
            email: admin.email,
            first_name: admin.first_name,
            last_name: admin.last_name,
            role: admin.role,
            access_status: admin.access_status,
        })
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

impl UserRepository for InMemoryOrganization {
    async fn find(&self, id: UserId) -> Result<Option<User>, UserRepositoryError> {
        Ok(self.admin().filter(|admin| admin.id == id))
    }

    async fn find_by_email(&self, email: &UserEmail) -> Result<Option<User>, UserRepositoryError> {
        Ok(self.admin().filter(|admin| admin.email == *email))
    }
}

/// Hashes a password without computing anything.
pub struct InstantHasher;

impl PasswordHasher for InstantHasher {
    async fn hash(&self, password: &Password) -> Result<PasswordHash, AuthPortError> {
        Ok(hash_of(password.expose()))
    }
}
