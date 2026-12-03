use std::fmt::Write;

use chrono::{DateTime, Utc};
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
    async fn open(
        &self,
        session: &Session,
        replaced: Option<&SessionIdentifier>,
    ) -> Result<SessionIdentifier, AuthPortError> {
        let identifier = random_identifier()?;
        // Dropped before `commit`, at an early return, the transaction is rolled back.
        let mut transaction = self.pool.begin().await.map_err(storage_failed)?;

        sqlx::query!(
            "INSERT INTO sessions (identifier_hash, user_id, logged_in_at, last_activity_at)
             VALUES ($1, $2, $3, $4)",
            &hash_of(&identifier),
            session.user_id.value(),
            session.logged_in_at,
            session.last_activity_at
        )
        .execute(&mut *transaction)
        .await
        .map_err(storage_failed)?;
        if let Some(replaced) = replaced {
            sqlx::query!(
                "DELETE FROM sessions WHERE identifier_hash = $1",
                &hash_of(replaced)
            )
            .execute(&mut *transaction)
            .await
            .map_err(storage_failed)?;
        }
        transaction.commit().await.map_err(storage_failed)?;

        Ok(identifier)
    }

    async fn find(&self, identifier: &SessionIdentifier) -> Result<Option<Session>, AuthPortError> {
        let row = sqlx::query!(
            "SELECT user_id, logged_in_at, last_activity_at
             FROM sessions
             WHERE identifier_hash = $1",
            &hash_of(identifier)
        )
        .fetch_optional(&self.pool)
        .await
        .map_err(storage_failed)?;

        Ok(row.map(|row| Session {
            user_id: UserId::new(row.user_id),
            logged_in_at: row.logged_in_at,
            last_activity_at: row.last_activity_at,
        }))
    }

    async fn renew(
        &self,
        identifier: &SessionIdentifier,
        last_activity_at: DateTime<Utc>,
    ) -> Result<(), AuthPortError> {
        sqlx::query!(
            "UPDATE sessions
             SET last_activity_at = $2
             WHERE identifier_hash = $1 AND last_activity_at < $2",
            &hash_of(identifier),
            last_activity_at
        )
        .execute(&self.pool)
        .await
        .map_err(storage_failed)?;

        Ok(())
    }

    async fn delete_if_unused_since(
        &self,
        identifier: &SessionIdentifier,
        last_activity_at: DateTime<Utc>,
    ) -> Result<(), AuthPortError> {
        sqlx::query!(
            "DELETE FROM sessions WHERE identifier_hash = $1 AND last_activity_at <= $2",
            &hash_of(identifier),
            last_activity_at
        )
        .execute(&self.pool)
        .await
        .map_err(storage_failed)?;

        Ok(())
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

    /// This time of the day of the tests, such as `09:00:00`.
    fn today_at(time: &str) -> DateTime<Utc> {
        format!("2026-12-02T{time}Z").parse().unwrap()
    }

    /// A session of this user, opened at 08:00 and used until 09:00.
    fn session_of(user_id: UserId) -> Session {
        Session {
            user_id,
            logged_in_at: today_at("08:00:00"),
            last_activity_at: today_at("09:00:00"),
        }
    }

    #[sqlx::test(migrator = "crate::database::MIGRATOR")]
    async fn an_opened_session_is_found_by_its_identifier_with_its_dates(pool: PgPool) {
        let sessions = PgSessionStore::new(pool.clone());
        let ada = insert_user(&pool, "ada@example.com", "active").await;
        let bob = insert_user(&pool, "bob@example.com", "active").await;

        let of_ada = sessions.open(&session_of(ada), None).await.unwrap();
        let of_bob = sessions.open(&session_of(bob), None).await.unwrap();

        let found = sessions.find(&of_ada).await.unwrap();
        assert_eq!(found, Some(session_of(ada)));
        let found = sessions.find(&of_bob).await.unwrap();
        assert_eq!(found, Some(session_of(bob)));
    }

    #[sqlx::test(migrator = "crate::database::MIGRATOR")]
    async fn an_identifier_that_was_never_issued_finds_no_session(pool: PgPool) {
        let sessions = PgSessionStore::new(pool.clone());
        let ada = insert_user(&pool, "ada@example.com", "active").await;
        sessions.open(&session_of(ada), None).await.unwrap();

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
            let identifier = sessions.open(&session_of(ada), None).await.unwrap();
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

        let identifier = sessions.open(&session_of(ada), None).await.unwrap();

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

    async fn count(pool: &PgPool) -> i64 {
        sqlx::query_scalar("SELECT count(*) FROM sessions")
            .fetch_one(pool)
            .await
            .unwrap()
    }

    #[sqlx::test(migrator = "crate::database::MIGRATOR")]
    async fn opening_a_session_deletes_the_one_it_replaces_and_no_other(pool: PgPool) {
        let sessions = PgSessionStore::new(pool.clone());
        let ada = insert_user(&pool, "ada@example.com", "active").await;
        let replaced = sessions.open(&session_of(ada), None).await.unwrap();
        let other = sessions.open(&session_of(ada), None).await.unwrap();

        let new = sessions
            .open(&session_of(ada), Some(&replaced))
            .await
            .unwrap();

        assert_eq!(sessions.find(&replaced).await.unwrap(), None);
        for kept in [other, new] {
            let found = sessions.find(&kept).await.unwrap();
            assert_eq!(found, Some(session_of(ada)));
        }
    }

    /// Reads the table on purpose: nobody gets the identifier of a session left by a failure.
    #[sqlx::test(migrator = "crate::database::MIGRATOR")]
    async fn no_session_is_opened_when_the_replaced_one_cannot_be_deleted(pool: PgPool) {
        let sessions = PgSessionStore::new(pool.clone());
        let ada = insert_user(&pool, "ada@example.com", "active").await;
        let replaced = sessions.open(&session_of(ada), None).await.unwrap();
        // A row that refers to the session makes PostgreSQL refuse to delete it.
        for statement in [
            "CREATE TABLE references_to_sessions (hash bytea REFERENCES sessions)",
            "INSERT INTO references_to_sessions SELECT identifier_hash FROM sessions",
        ] {
            sqlx::query(statement).execute(&pool).await.unwrap();
        }

        let opened = sessions.open(&session_of(ada), Some(&replaced)).await;

        assert!(opened.is_err());
        assert_eq!(count(&pool).await, 1);
        let found = sessions.find(&replaced).await.unwrap();
        assert_eq!(found, Some(session_of(ada)));
    }

    #[sqlx::test(migrator = "crate::database::MIGRATOR")]
    async fn no_session_is_deleted_when_the_new_one_cannot_be_opened(pool: PgPool) {
        let sessions = PgSessionStore::new(pool.clone());
        let ada = insert_user(&pool, "ada@example.com", "active").await;
        let nobody = UserId::new(sqlx::types::Uuid::nil());
        let kept = sessions.open(&session_of(ada), None).await.unwrap();

        let opened = sessions.open(&session_of(nobody), Some(&kept)).await;

        assert!(opened.is_err());
        let found = sessions.find(&kept).await.unwrap();
        assert_eq!(found, Some(session_of(ada)));
    }

    #[sqlx::test(migrator = "crate::database::MIGRATOR")]
    async fn renewing_a_session_changes_its_last_activity_only(pool: PgPool) {
        let sessions = PgSessionStore::new(pool.clone());
        let ada = insert_user(&pool, "ada@example.com", "active").await;
        let renewed = sessions.open(&session_of(ada), None).await.unwrap();
        let other = sessions.open(&session_of(ada), None).await.unwrap();
        let now = today_at("16:59:59");

        sessions.renew(&renewed, now).await.unwrap();

        let expected = Session {
            last_activity_at: now,
            ..session_of(ada)
        };
        assert_eq!(sessions.find(&renewed).await.unwrap(), Some(expected));
        let other = sessions.find(&other).await.unwrap();
        assert_eq!(other, Some(session_of(ada)));
    }

    /// Two simultaneous requests: the one received first writes last.
    #[sqlx::test(migrator = "crate::database::MIGRATOR")]
    async fn an_earlier_activity_does_not_replace_a_later_one(pool: PgPool) {
        let sessions = PgSessionStore::new(pool.clone());
        let ada = insert_user(&pool, "ada@example.com", "active").await;
        let identifier = sessions.open(&session_of(ada), None).await.unwrap();
        let later = today_at("10:00:01");

        sessions.renew(&identifier, later).await.unwrap();
        sessions
            .renew(&identifier, today_at("10:00:00"))
            .await
            .unwrap();

        let session = sessions.find(&identifier).await.unwrap().unwrap();
        assert_eq!(session.last_activity_at, later);
    }

    #[sqlx::test(migrator = "crate::database::MIGRATOR")]
    async fn a_deleted_session_is_not_found_again_and_the_others_are(pool: PgPool) {
        let sessions = PgSessionStore::new(pool.clone());
        let ada = insert_user(&pool, "ada@example.com", "active").await;
        let deleted = sessions.open(&session_of(ada), None).await.unwrap();
        let other = sessions.open(&session_of(ada), None).await.unwrap();

        sessions
            .delete_if_unused_since(&deleted, today_at("09:00:00"))
            .await
            .unwrap();
        // The renewal of a request received before the deletion, written late.
        sessions
            .renew(&deleted, today_at("10:00:00"))
            .await
            .unwrap();

        assert_eq!(sessions.find(&deleted).await.unwrap(), None);
        let other = sessions.find(&other).await.unwrap();
        assert_eq!(other, Some(session_of(ada)));
    }

    /// Two simultaneous requests: one read the session as idle, the other renewed it since.
    #[sqlx::test(migrator = "crate::database::MIGRATOR")]
    async fn a_session_renewed_since_it_was_read_is_not_deleted(pool: PgPool) {
        let sessions = PgSessionStore::new(pool.clone());
        let ada = insert_user(&pool, "ada@example.com", "active").await;
        let identifier = sessions.open(&session_of(ada), None).await.unwrap();
        let read = sessions.find(&identifier).await.unwrap().unwrap();
        let renewed_at = today_at("16:59:59");
        sessions.renew(&identifier, renewed_at).await.unwrap();

        sessions
            .delete_if_unused_since(&identifier, read.last_activity_at)
            .await
            .unwrap();

        let session = sessions.find(&identifier).await.unwrap().unwrap();
        assert_eq!(session.last_activity_at, renewed_at);
    }

    #[sqlx::test(migrator = "crate::database::MIGRATOR")]
    async fn deleting_a_session_that_does_not_exist_is_not_an_error(pool: PgPool) {
        let sessions = PgSessionStore::new(pool);
        let identifier = SessionIdentifier::new("never-issued".to_owned());

        let deleted = sessions
            .delete_if_unused_since(&identifier, today_at("09:00:00"))
            .await;

        assert_eq!(deleted, Ok(()));
    }
}
