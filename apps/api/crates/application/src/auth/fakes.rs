//! The ports of the use cases, in memory.
#![allow(clippy::unwrap_used)]

use std::sync::{Arc, Mutex};

use domain::auth::{
    AuthPortError, Credentials, CredentialsRepository, Password, PasswordHash, PasswordVerifier,
    Session, SessionIdentifier, SessionStore,
};
use domain::shared::UserId;
use domain::users::{User, UserEmail, UserRepository, UserRepositoryError};

/// One user, with their user email.
#[derive(Clone)]
pub struct InMemoryCredentials {
    pub email: &'static str,
    pub credentials: Credentials,
}

impl CredentialsRepository for InMemoryCredentials {
    async fn find_by_user_email(
        &self,
        email: &UserEmail,
    ) -> Result<Option<Credentials>, AuthPortError> {
        let found = email.as_str() == self.email;

        Ok(found.then(|| self.credentials.clone()))
    }
}

pub const DUMMY_HASH: &str = "hash of nothing";

/// The hash that `RecordingVerifier` accepts for a password.
pub fn hash_of(password: &str) -> PasswordHash {
    PasswordHash::new(format!("hash of {password}"))
}

/// Verifies a password without computing anything, and records each hash it was given.
/// Its dummy hash matches the password `nothing`.
#[derive(Clone, Default)]
pub struct RecordingVerifier {
    verified: Arc<Mutex<Vec<String>>>,
}

impl RecordingVerifier {
    pub fn verified(&self) -> Vec<String> {
        self.verified.lock().unwrap().clone()
    }
}

impl PasswordVerifier for RecordingVerifier {
    async fn matches(
        &self,
        password: &Password,
        hash: &PasswordHash,
    ) -> Result<bool, AuthPortError> {
        self.verified.lock().unwrap().push(hash.expose().to_owned());

        Ok(*hash == hash_of(password.expose()))
    }

    fn dummy_hash(&self) -> PasswordHash {
        PasswordHash::new(DUMMY_HASH.to_owned())
    }
}

/// The sessions, in the order they were opened: the identifier of each is its position.
#[derive(Clone, Default)]
pub struct InMemorySessions {
    sessions: Arc<Mutex<Vec<Session>>>,
}

impl InMemorySessions {
    pub fn opened(&self) -> Vec<Session> {
        self.sessions.lock().unwrap().clone()
    }
}

impl SessionStore for InMemorySessions {
    async fn open(&self, session: &Session) -> Result<SessionIdentifier, AuthPortError> {
        let mut sessions = self.sessions.lock().unwrap();
        sessions.push(session.clone());

        Ok(SessionIdentifier::new((sessions.len() - 1).to_string()))
    }

    async fn find(&self, identifier: &SessionIdentifier) -> Result<Option<Session>, AuthPortError> {
        let position = identifier.expose().parse::<usize>().ok();
        let sessions = self.sessions.lock().unwrap();

        Ok(position.and_then(|position| sessions.get(position).cloned()))
    }
}

/// Sessions whose storage does not respond.
pub struct UnavailableSessions;

impl SessionStore for UnavailableSessions {
    async fn open(&self, _session: &Session) -> Result<SessionIdentifier, AuthPortError> {
        Err(AuthPortError::Storage("sessions are down".to_owned()))
    }

    async fn find(
        &self,
        _identifier: &SessionIdentifier,
    ) -> Result<Option<Session>, AuthPortError> {
        Err(AuthPortError::Storage("sessions are down".to_owned()))
    }
}

pub struct InMemoryUsers(pub Vec<User>);

impl UserRepository for InMemoryUsers {
    async fn find(&self, id: UserId) -> Result<Option<User>, UserRepositoryError> {
        Ok(self.0.iter().find(|user| user.id == id).cloned())
    }
}

/// Users whose storage does not respond.
pub struct UnavailableUsers;

impl UserRepository for UnavailableUsers {
    async fn find(&self, _id: UserId) -> Result<Option<User>, UserRepositoryError> {
        Err(UserRepositoryError("users are down".to_owned()))
    }
}
