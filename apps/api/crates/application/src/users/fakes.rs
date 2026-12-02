//! The ports of the use cases, in memory.
#![allow(clippy::unwrap_used)]

use std::sync::{Arc, Mutex};

use domain::auth::{AuthPortError, Password, PasswordHash, PasswordHasher};
use domain::users::{
    NewUser, OrganizationAdminRepository, OrganizationAdminRepositoryError, Role, UserIdentity,
};

use crate::auth::fakes::hash_of;

/// A stored user, with their password.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct StoredUser {
    pub user: NewUser,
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
        users.retain(|stored| stored.user.role == Role::OrganizationAdmin);

        Ok(users
            .into_iter()
            .map(|stored| stored.user.identity)
            .collect())
    }

    async fn create_first(
        &self,
        admin: &NewUser,
        password_hash: &PasswordHash,
    ) -> Result<(), OrganizationAdminRepositoryError> {
        if !self.find_identities().await?.is_empty() {
            return Err(OrganizationAdminRepositoryError::AlreadyExists);
        }
        let mut users = self.users.lock().unwrap();
        if users
            .iter()
            .any(|stored| stored.user.identity.email == admin.identity.email)
        {
            return Err(OrganizationAdminRepositoryError::UserEmailTaken);
        }

        users.push(StoredUser {
            user: admin.clone(),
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

/// While it hashes, another run creates its organization admin.
pub struct OvertakenHasher {
    pub users: InMemoryUsers,
    pub created_meanwhile: StoredUser,
}

impl PasswordHasher for OvertakenHasher {
    async fn hash(&self, password: &Password) -> Result<PasswordHash, AuthPortError> {
        let StoredUser {
            user,
            password_hash,
        } = &self.created_meanwhile;
        self.users.create_first(user, password_hash).await.unwrap();

        InstantHasher.hash(password).await
    }
}
