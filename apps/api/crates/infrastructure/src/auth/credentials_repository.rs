use domain::auth::{AuthPortError, Credentials, CredentialsRepository, PasswordHash};
use domain::shared::UserId;
use domain::users::UserEmail;
use sqlx::PgConnection;

use crate::auth::storage_failed;
use crate::database::PgPool;
use crate::users::columns;

/// The credentials of the table `credentials`, with the user they belong to.
#[derive(Debug, Clone)]
pub struct PgCredentialsRepository {
    pool: PgPool,
}

impl PgCredentialsRepository {
    pub fn new(pool: PgPool) -> Self {
        Self { pool }
    }
}

impl CredentialsRepository for PgCredentialsRepository {
    async fn find_by_user_email(
        &self,
        email: &UserEmail,
    ) -> Result<Option<Credentials>, AuthPortError> {
        // The `?` of the alias tells sqlx that the column may be null: a user who has not
        // chosen a password has no row in `credentials`.
        let row = sqlx::query!(
            r#"SELECT users.id, users.access_status, credentials.password_hash AS "password_hash?"
               FROM users
               LEFT JOIN credentials ON credentials.user_id = users.id
               WHERE users.email = $1"#,
            email.as_str()
        )
        .fetch_optional(&self.pool)
        .await
        .map_err(storage_failed)?;

        let Some(row) = row else {
            return Ok(None);
        };
        // `transpose` turns an optional result into the result of an option, for the `?`.
        let password_hash = row
            .password_hash
            .map(PasswordHash::parse)
            .transpose()
            .map_err(storage_failed)?;
        let credentials = Credentials {
            user_id: UserId::new(row.id),
            access_status: columns::access_status(&row.access_status).map_err(storage_failed)?,
            password_hash,
        };

        Ok(Some(credentials))
    }
}

/// Stores the password of a user who has none, in the transaction that the caller owns.
pub async fn insert_credentials(
    connection: &mut PgConnection,
    user_id: UserId,
    password_hash: &PasswordHash,
) -> Result<(), sqlx::Error> {
    sqlx::query!(
        "INSERT INTO credentials (user_id, password_hash) VALUES ($1, $2)",
        user_id.value(),
        password_hash.expose()
    )
    .execute(connection)
    .await?;

    Ok(())
}

#[cfg(test)]
mod tests {
    use domain::auth::{Password, PasswordHasher as _};
    use domain::users::UserAccessStatus;

    use crate::auth::Argon2Passwords;
    use crate::test_support::insert_user;

    use super::*;

    const INSERT_CREDENTIALS: &str =
        "INSERT INTO credentials (user_id, password_hash) VALUES ($1, $2)";

    fn email(text: &str) -> UserEmail {
        UserEmail::parse(text).unwrap()
    }

    async fn hash_of(password: &str) -> PasswordHash {
        let password = Password::new(password.to_owned()).unwrap();

        Argon2Passwords.hash(&password).await.unwrap()
    }

    #[sqlx::test(migrator = "crate::database::MIGRATOR")]
    async fn the_credentials_of_a_user_are_found_by_their_user_email(pool: PgPool) {
        let repository = PgCredentialsRepository::new(pool.clone());
        let ada = insert_user(&pool, "ada@example.com", "deactivated").await;
        let bob = insert_user(&pool, "bob@example.com", "active").await;
        let hash = hash_of("correct-horse").await;
        for (user, hash) in [(ada, hash.clone()), (bob, hash_of("other").await)] {
            sqlx::query(INSERT_CREDENTIALS)
                .bind(user.value())
                .bind(hash.expose())
                .execute(&pool)
                .await
                .unwrap();
        }

        let found = repository
            .find_by_user_email(&email("Ada@Example.com"))
            .await
            .unwrap();

        let expected = Credentials {
            user_id: ada,
            access_status: UserAccessStatus::Deactivated,
            password_hash: Some(hash),
        };
        assert_eq!(found, Some(expected));
    }

    #[sqlx::test(migrator = "crate::database::MIGRATOR")]
    async fn a_user_who_has_not_chosen_a_password_has_credentials_without_a_hash(pool: PgPool) {
        let repository = PgCredentialsRepository::new(pool.clone());
        let ada = insert_user(&pool, "ada@example.com", "pending").await;

        let found = repository
            .find_by_user_email(&email("ada@example.com"))
            .await
            .unwrap();

        let expected = Credentials {
            user_id: ada,
            access_status: UserAccessStatus::Pending,
            password_hash: None,
        };
        assert_eq!(found, Some(expected));
    }

    #[sqlx::test(migrator = "crate::database::MIGRATOR")]
    async fn an_unknown_user_email_has_no_credentials(pool: PgPool) {
        let repository = PgCredentialsRepository::new(pool);

        let found = repository
            .find_by_user_email(&email("nobody@example.com"))
            .await
            .unwrap();

        assert_eq!(found, None);
    }

    #[sqlx::test(migrator = "crate::database::MIGRATOR")]
    async fn a_text_that_is_not_an_argon2id_hash_cannot_be_stored(pool: PgPool) {
        let ada = insert_user(&pool, "ada@example.com", "active").await;

        let refused = sqlx::query(INSERT_CREDENTIALS)
            .bind(ada.value())
            .bind("correct-horse")
            .execute(&pool)
            .await;

        let error = refused.unwrap_err().into_database_error().unwrap();
        assert!(error.is_check_violation());
    }

    /// The check of the table only reads the start of the text.
    #[sqlx::test(migrator = "crate::database::MIGRATOR")]
    async fn a_corrupted_stored_hash_is_an_error_that_does_not_show_it(pool: PgPool) {
        let repository = PgCredentialsRepository::new(pool.clone());
        let ada = insert_user(&pool, "ada@example.com", "active").await;
        sqlx::query(INSERT_CREDENTIALS)
            .bind(ada.value())
            .bind("$argon2id$corrupted")
            .execute(&pool)
            .await
            .unwrap();

        let error = repository
            .find_by_user_email(&email("ada@example.com"))
            .await
            .unwrap_err();

        assert!(matches!(error, AuthPortError::Storage(_)));
        assert!(!error.to_string().contains("corrupted"), "{error}");
    }
}
