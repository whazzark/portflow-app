//! The ports of the use cases, in memory.
#![allow(clippy::unwrap_used)]

use std::sync::{Arc, Mutex};

use domain::auth::{AuthPortError, Password, PasswordHash, PasswordHasher};
use domain::users::{
    OrganizationAdminRepository, OrganizationAdminRepositoryError, Role, UserAccessStatus,
    UserIdentity,
};

use crate::auth::fakes::hash_of;

/// A stored user, with their password.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct StoredUser {
    pub identity: UserIdentity,
    pub role: Role,
    pub access_status: UserAccessStatus,
    pub password_hash: PasswordHash,
}

#[derive(Clone, Default)]
pub struct InMemoryUsers {
    users: Arc<Mutex<Vec<StoredUser>>>,
}

impl InMemoryUsers {
    pub fn holding(users: Vec<StoredUser>) -> Self {
        Self {
            users: Arc::new(Mutex::new(users)),
        }
    }

    pub fn stored(&self) -> Vec<StoredUser> {
        self.users.lock().unwrap().clone()
    }
}

impl OrganizationAdminRepository for InMemoryUsers {
    async fn find_identities(&self) -> Result<Vec<UserIdentity>, OrganizationAdminRepositoryError> {
        let mut users = self.stored();
        users.retain(|stored| stored.role == Role::OrganizationAdmin);

        Ok(users.into_iter().map(|stored| stored.identity).collect())
    }

    async fn create_first(
        &self,
        identity: &UserIdentity,
        password_hash: &PasswordHash,
    ) -> Result<(), OrganizationAdminRepositoryError> {
        if !self.find_identities().await?.is_empty() {
            return Err(OrganizationAdminRepositoryError::AlreadyExists);
        }
        let mut users = self.users.lock().unwrap();
        if users
            .iter()
            .any(|stored| stored.identity.email == identity.email)
        {
            return Err(OrganizationAdminRepositoryError::UserEmailTaken);
        }

        users.push(StoredUser {
            identity: identity.clone(),
            role: Role::OrganizationAdmin,
            access_status: UserAccessStatus::Active,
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
