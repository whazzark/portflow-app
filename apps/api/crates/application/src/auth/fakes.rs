//! The ports of the use cases, in memory.
#![allow(clippy::unwrap_used)]

use std::collections::BTreeMap;
use std::sync::{Arc, Mutex};

use chrono::{DateTime, Utc};
use domain::auth::{
    AuthPortError, Clock, Credentials, CredentialsRepository, Password, PasswordHash,
    PasswordVerifier, Session, SessionIdentifier, SessionStore,
};
use domain::shared::UserId;
use domain::users::{User, UserEmail, UserRepository, UserRepositoryError};

/// A clock that shows the time a test sets. Its clones show the same time.
#[derive(Clone)]
pub struct FakeClock(Arc<Mutex<DateTime<Utc>>>);

impl FakeClock {
    pub fn at(now: DateTime<Utc>) -> Self {
        Self(Arc::new(Mutex::new(now)))
    }

    pub fn set(&self, now: DateTime<Utc>) {
        *self.0.lock().unwrap() = now;
    }
}

impl Clock for FakeClock {
    fn now(&self) -> DateTime<Utc> {
        *self.0.lock().unwrap()
    }
}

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

/// The hash that `RecordingVerifier` accepts for a password: the form of a real one, with
/// the password in hexadecimal in the place of the hash.
pub fn hash_of(password: &str) -> PasswordHash {
    let digits: String = password.bytes().map(|b| format!("{b:02x}")).collect();

    PasswordHash::parse(format!("$argon2id$v=19$m=19456,t=2,p=1$salt${digits}")).unwrap()
}

/// The dummy hash of `RecordingVerifier`: it accepts the password `nothing`.
pub fn dummy_hash() -> PasswordHash {
    hash_of("nothing")
}

/// Verifies a password without computing anything, and records each hash it was given.
#[derive(Clone, Default)]
pub struct RecordingVerifier {
    verified: Arc<Mutex<Vec<PasswordHash>>>,
}

impl RecordingVerifier {
    pub fn verified(&self) -> Vec<PasswordHash> {
        self.verified.lock().unwrap().clone()
    }
}

impl PasswordVerifier for RecordingVerifier {
    async fn matches(
        &self,
        password: &Password,
        hash: &PasswordHash,
    ) -> Result<bool, AuthPortError> {
        self.verified.lock().unwrap().push(hash.clone());

        Ok(*hash == hash_of(password.expose()))
    }

    fn dummy_hash(&self) -> Result<PasswordHash, AuthPortError> {
        Ok(dummy_hash())
    }
}

/// The sessions, by the text of their identifier.
#[derive(Clone, Default)]
pub struct InMemorySessions(Arc<Mutex<SessionTable>>);

#[derive(Default)]
struct SessionTable {
    /// How many sessions were ever opened: the next identifier.
    issued: usize,
    sessions: BTreeMap<String, Session>,
}

impl InMemorySessions {
    /// The sessions that were opened and not deleted.
    pub fn opened(&self) -> Vec<Session> {
        let table = self.0.lock().unwrap();

        table.sessions.values().cloned().collect()
    }
}

impl SessionStore for InMemorySessions {
    async fn open(
        &self,
        session: &Session,
        replaced: Option<&SessionIdentifier>,
    ) -> Result<SessionIdentifier, AuthPortError> {
        let mut table = self.0.lock().unwrap();
        let identifier = SessionIdentifier::new(table.issued.to_string());
        table.issued += 1;
        table
            .sessions
            .insert(identifier.expose().to_owned(), session.clone());
        if let Some(replaced) = replaced {
            table.sessions.remove(replaced.expose());
        }

        Ok(identifier)
    }

    async fn find(&self, identifier: &SessionIdentifier) -> Result<Option<Session>, AuthPortError> {
        let table = self.0.lock().unwrap();

        Ok(table.sessions.get(identifier.expose()).cloned())
    }

    async fn renew(
        &self,
        identifier: &SessionIdentifier,
        last_activity_at: DateTime<Utc>,
    ) -> Result<(), AuthPortError> {
        let mut table = self.0.lock().unwrap();
        if let Some(session) = table.sessions.get_mut(identifier.expose()) {
            session.last_activity_at = session.last_activity_at.max(last_activity_at);
        }

        Ok(())
    }

    async fn delete_if_unused_since(
        &self,
        identifier: &SessionIdentifier,
        last_activity_at: DateTime<Utc>,
    ) -> Result<(), AuthPortError> {
        let mut table = self.0.lock().unwrap();
        let session = table.sessions.get(identifier.expose());
        if session.is_some_and(|session| session.last_activity_at <= last_activity_at) {
            table.sessions.remove(identifier.expose());
        }

        Ok(())
    }
}

/// Sessions that another request, received at `renewed_at`, renews just after each reading.
#[derive(Clone)]
pub struct SessionsRenewedMeanwhile {
    pub sessions: InMemorySessions,
    pub renewed_at: DateTime<Utc>,
}

impl SessionStore for SessionsRenewedMeanwhile {
    async fn open(
        &self,
        session: &Session,
        replaced: Option<&SessionIdentifier>,
    ) -> Result<SessionIdentifier, AuthPortError> {
        self.sessions.open(session, replaced).await
    }

    async fn find(&self, identifier: &SessionIdentifier) -> Result<Option<Session>, AuthPortError> {
        let session = self.sessions.find(identifier).await?;
        self.sessions.renew(identifier, self.renewed_at).await?;

        Ok(session)
    }

    async fn renew(
        &self,
        identifier: &SessionIdentifier,
        last_activity_at: DateTime<Utc>,
    ) -> Result<(), AuthPortError> {
        self.sessions.renew(identifier, last_activity_at).await
    }

    async fn delete_if_unused_since(
        &self,
        identifier: &SessionIdentifier,
        last_activity_at: DateTime<Utc>,
    ) -> Result<(), AuthPortError> {
        self.sessions
            .delete_if_unused_since(identifier, last_activity_at)
            .await
    }
}

/// Sessions whose storage does not respond.
pub struct UnavailableSessions;

impl SessionStore for UnavailableSessions {
    async fn open(
        &self,
        _session: &Session,
        _replaced: Option<&SessionIdentifier>,
    ) -> Result<SessionIdentifier, AuthPortError> {
        Err(AuthPortError::Storage("sessions are down".to_owned()))
    }

    async fn find(
        &self,
        _identifier: &SessionIdentifier,
    ) -> Result<Option<Session>, AuthPortError> {
        Err(AuthPortError::Storage("sessions are down".to_owned()))
    }

    async fn renew(
        &self,
        _identifier: &SessionIdentifier,
        _last_activity_at: DateTime<Utc>,
    ) -> Result<(), AuthPortError> {
        Err(AuthPortError::Storage("sessions are down".to_owned()))
    }

    async fn delete_if_unused_since(
        &self,
        _identifier: &SessionIdentifier,
        _last_activity_at: DateTime<Utc>,
    ) -> Result<(), AuthPortError> {
        Err(AuthPortError::Storage("sessions are down".to_owned()))
    }
}

#[derive(Clone)]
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
