use std::fmt::Write;

use domain::auth::{AuthPortError, Session, SessionIdentifier, SessionStore};
use domain::shared::UserId;
use sha2::{Digest, Sha256};

use crate::auth::storage_failed;
use crate::database::PgPool;

/// The size of a session identifier: 256 bits, so that none can be guessed.
const IDENTIFIER_BYTES: usize = 32;

/// The sessions of the table `sessions`, which holds a hash of each identifier.
#[derive(Debug, Clone)]
pub struct PgSessionStore {
    pool: PgPool,
}

impl PgSessionStore {
    pub fn new(pool: PgPool) -> Self {
        Self { pool }
    }
}

impl SessionStore for PgSessionStore {
    async fn open(&self, session: &Session) -> Result<SessionIdentifier, AuthPortError> {
        let identifier = random_identifier()?;

        sqlx::query!(
            "INSERT INTO sessions (identifier_hash, user_id) VALUES ($1, $2)",
            &hash_of(&identifier),
            session.user_id.value()
        )
        .execute(&self.pool)
        .await
        .map_err(storage_failed)?;

        Ok(identifier)
    }

    async fn find(&self, identifier: &SessionIdentifier) -> Result<Option<Session>, AuthPortError> {
        let row = sqlx::query!(
            "SELECT user_id FROM sessions WHERE identifier_hash = $1",
            &hash_of(identifier)
        )
        .fetch_optional(&self.pool)
        .await
        .map_err(storage_failed)?;

        Ok(row.map(|row| Session {
            user_id: UserId::new(row.user_id),
        }))
    }
}

/// A new identifier from the generator of the operating system, written in hexadecimal.
fn random_identifier() -> Result<SessionIdentifier, AuthPortError> {
    let mut bytes = [0_u8; IDENTIFIER_BYTES];
    getrandom::fill(&mut bytes)
        .map_err(|error| AuthPortError::IdentifierGeneration(error.to_string()))?;

    let mut value = String::with_capacity(2 * IDENTIFIER_BYTES);
    for byte in bytes {
        // Writing to a `String` cannot fail.
        let _ = write!(value, "{byte:02x}");
    }

    Ok(SessionIdentifier::new(value))
}

/// SHA-256 is enough here, unlike for a password: the value is random, so nobody can
/// find it again by trying likely ones.
fn hash_of(identifier: &SessionIdentifier) -> Vec<u8> {
    Sha256::digest(identifier.expose()).to_vec()
}

#[cfg(test)]
mod tests {
    use std::collections::HashSet;

    use crate::test_support::insert_user;

    use super::*;

    #[sqlx::test(migrator = "crate::database::MIGRATOR")]
    async fn an_opened_session_is_found_by_its_identifier(pool: PgPool) {
        let sessions = PgSessionStore::new(pool.clone());
        let ada = insert_user(&pool, "ada@example.com", "active").await;
        let bob = insert_user(&pool, "bob@example.com", "active").await;

        let of_ada = sessions.open(&Session { user_id: ada }).await.unwrap();
        let of_bob = sessions.open(&Session { user_id: bob }).await.unwrap();

        let found = sessions.find(&of_ada).await.unwrap();
        assert_eq!(found, Some(Session { user_id: ada }));
        let found = sessions.find(&of_bob).await.unwrap();
        assert_eq!(found, Some(Session { user_id: bob }));
    }

    #[sqlx::test(migrator = "crate::database::MIGRATOR")]
    async fn an_identifier_that_was_never_issued_finds_no_session(pool: PgPool) {
        let sessions = PgSessionStore::new(pool.clone());
        let ada = insert_user(&pool, "ada@example.com", "active").await;
        sessions.open(&Session { user_id: ada }).await.unwrap();

        for value in ["", "never-issued", &"0".repeat(64)] {
            let identifier = SessionIdentifier::new(value.to_owned());

            assert_eq!(sessions.find(&identifier).await.unwrap(), None);
        }
    }

    #[sqlx::test(migrator = "crate::database::MIGRATOR")]
    async fn every_identifier_is_a_new_value_of_256_bits(pool: PgPool) {
        let sessions = PgSessionStore::new(pool.clone());
        let ada = insert_user(&pool, "ada@example.com", "active").await;
        let mut identifiers = HashSet::new();

        for _ in 0..20 {
            let identifier = sessions.open(&Session { user_id: ada }).await.unwrap();
            let value = identifier.expose().to_owned();

            assert_eq!(value.len(), 64);
            assert!(value.chars().all(|c| c.is_ascii_hexdigit()), "{value}");
            identifiers.insert(value);
        }

        assert_eq!(identifiers.len(), 20);
    }

    /// Reads the table on purpose: what it must not hold cannot be seen otherwise.
    #[sqlx::test(migrator = "crate::database::MIGRATOR")]
    async fn the_database_holds_a_hash_of_the_identifier_never_its_value(pool: PgPool) {
        let sessions = PgSessionStore::new(pool.clone());
        let ada = insert_user(&pool, "ada@example.com", "active").await;

        let identifier = sessions.open(&Session { user_id: ada }).await.unwrap();

        // The row as text, and the hash it holds when PostgreSQL computes it.
        let (row, expected): (String, String) =
            sqlx::query_as("SELECT sessions::text, encode(sha256($1), 'hex') FROM sessions")
                .bind(identifier.expose().as_bytes())
                .fetch_one(&pool)
                .await
                .unwrap();
        assert!(!row.contains(identifier.expose()));
        assert!(row.contains(&expected), "{row}");
    }
}
