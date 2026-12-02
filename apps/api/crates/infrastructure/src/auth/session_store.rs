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
