use domain::auth::PasswordHash;
use domain::shared::UserId;
use domain::users::{
    NewUser, OrganizationAdminRepository, OrganizationAdminRepositoryError, Role, UserEmail,
    UserIdentity,
};

use crate::auth::insert_credentials;
use crate::database::PgPool;
use crate::users::columns;

/// The users of the table `users` who are organization admins.
#[derive(Debug, Clone)]
pub struct PgOrganizationAdminRepository {
    pool: PgPool,
}

impl PgOrganizationAdminRepository {
    pub fn new(pool: PgPool) -> Self {
        Self { pool }
    }
}

impl OrganizationAdminRepository for PgOrganizationAdminRepository {
    async fn find_identities(&self) -> Result<Vec<UserIdentity>, OrganizationAdminRepositoryError> {
        let rows = sqlx::query!(
            "SELECT email, first_name, last_name FROM users WHERE role = $1",
            columns::role_text(Role::OrganizationAdmin)
        )
        .fetch_all(&self.pool)
        .await
        .map_err(storage_failed)?;

        let mut identities = Vec::new();
        for row in rows {
            identities.push(UserIdentity {
                email: UserEmail::parse(&row.email).map_err(storage_failed)?,
                first_name: row.first_name,
                last_name: row.last_name,
            });
        }

        Ok(identities)
    }

    async fn create_first(
        &self,
        admin: &NewUser,
        password_hash: &PasswordHash,
    ) -> Result<(), OrganizationAdminRepositoryError> {
        // Dropped before `commit`, at an early return, the transaction is rolled back.
        let mut transaction = self.pool.begin().await.map_err(storage_failed)?;

        // Until the transaction ends, no other one writes a user: none can create an
        // organization admin between the check and the writing. Reading is not blocked.
        sqlx::query!("LOCK TABLE users IN SHARE ROW EXCLUSIVE MODE")
            .execute(&mut *transaction)
            .await
            .map_err(storage_failed)?;
        let an_admin_exists = sqlx::query_scalar!(
            r#"SELECT EXISTS (SELECT FROM users WHERE role = $1) AS "exists!""#,
            columns::role_text(Role::OrganizationAdmin)
        )
        .fetch_one(&mut *transaction)
        .await
        .map_err(storage_failed)?;
        if an_admin_exists {
            return Err(OrganizationAdminRepositoryError::AlreadyExists);
        }

        let user_id = sqlx::query_scalar!(
            "INSERT INTO users (email, first_name, last_name, role, access_status)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING id",
            admin.identity.email.as_str(),
            admin.identity.first_name,
            admin.identity.last_name,
            columns::role_text(admin.role),
            columns::access_status_text(admin.access_status)
        )
        .fetch_one(&mut *transaction)
        .await
        .map_err(insertion_failed)?;
        insert_credentials(&mut transaction, UserId::new(user_id), password_hash)
            .await
            .map_err(storage_failed)?;

        transaction.commit().await.map_err(storage_failed)
    }
}

/// The user email is the only value of a new user that has to be unique.
fn insertion_failed(error: sqlx::Error) -> OrganizationAdminRepositoryError {
    let is_taken = error
        .as_database_error()
        .is_some_and(|error| error.is_unique_violation());
    if is_taken {
        return OrganizationAdminRepositoryError::UserEmailTaken;
    }

    storage_failed(error)
}

fn storage_failed(error: impl std::error::Error) -> OrganizationAdminRepositoryError {
    OrganizationAdminRepositoryError::Storage(error.to_string())
}

#[cfg(test)]
mod tests {
    use domain::auth::{Credentials, CredentialsRepository as _};
    use domain::users::{User, UserAccessStatus, UserRepository as _};

    use crate::auth::PgCredentialsRepository;
    use crate::test_support::{insert_user, try_insert_user};
    use crate::users::PgUserRepository;

    use super::*;

    fn ada() -> NewUser {
        NewUser {
            identity: UserIdentity {
                email: UserEmail::parse("ada@example.com").unwrap(),
                first_name: "Ada".to_owned(),
                last_name: "Lovelace".to_owned(),
            },
            role: Role::OrganizationAdmin,
            access_status: UserAccessStatus::Active,
        }
    }

    fn password_hash() -> PasswordHash {
        let text = "$argon2id$v=19$m=19456,t=2,p=1$c2FsdHNhbHQ$aGFzaGhhc2g";

        PasswordHash::parse(text.to_owned()).unwrap()
    }

    async fn credentials_of(pool: &PgPool, user: &NewUser) -> Option<Credentials> {
        PgCredentialsRepository::new(pool.clone())
            .find_by_user_email(&user.identity.email)
            .await
            .unwrap()
    }

    #[sqlx::test(migrator = "crate::database::MIGRATOR")]
    async fn the_first_organization_admin_is_created_with_their_password(pool: PgPool) {
        let admins = PgOrganizationAdminRepository::new(pool.clone());
        insert_user(&pool, "carol@example.com", "active").await;

        admins.create_first(&ada(), &password_hash()).await.unwrap();

        let credentials = credentials_of(&pool, &ada()).await.unwrap();
        assert_eq!(credentials.password_hash, Some(password_hash()));
        let user = PgUserRepository::new(pool)
            .find(credentials.user_id)
            .await
            .unwrap();
        let expected = User {
            id: credentials.user_id,
            email: ada().identity.email,
            first_name: "Ada".to_owned(),
            last_name: "Lovelace".to_owned(),
            role: Role::OrganizationAdmin,
            access_status: UserAccessStatus::Active,
        };
        assert_eq!(user, Some(expected));
        assert_eq!(
            admins.find_identities().await.unwrap(),
            [ada().identity],
            "the observer is not an organization admin"
        );
    }

    #[sqlx::test(migrator = "crate::database::MIGRATOR")]
    async fn nothing_is_created_when_an_organization_admin_exists_whatever_their_status(
        pool: PgPool,
    ) {
        let admins = PgOrganizationAdminRepository::new(pool.clone());

        for access_status in ["pending", "active", "deactivated", "cancelled"] {
            let email = format!("{access_status}@example.com");
            let existing = try_insert_user(&pool, &email, "organization_admin", access_status)
                .await
                .unwrap();

            let refused = admins.create_first(&ada(), &password_hash()).await;

            let expected = Err(OrganizationAdminRepositoryError::AlreadyExists);
            assert_eq!(refused, expected, "{access_status}");
            assert_eq!(credentials_of(&pool, &ada()).await, None);
            let found = admins.find_identities().await.unwrap();
            assert_eq!(found.len(), 1, "{access_status}");
            assert_eq!(found[0].email.as_str(), email);

            sqlx::query("DELETE FROM users WHERE id = $1")
                .bind(existing.value())
                .execute(&pool)
                .await
                .unwrap();
        }
    }

    #[sqlx::test(migrator = "crate::database::MIGRATOR")]
    async fn a_user_email_that_is_taken_is_refused_and_its_user_is_not_changed(pool: PgPool) {
        let admins = PgOrganizationAdminRepository::new(pool.clone());
        insert_user(&pool, "ada@example.com", "pending").await;
        let before = credentials_of(&pool, &ada()).await;

        let refused = admins.create_first(&ada(), &password_hash()).await;

        let expected = Err(OrganizationAdminRepositoryError::UserEmailTaken);
        assert_eq!(refused, expected);
        assert_eq!(credentials_of(&pool, &ada()).await, before);
        assert_eq!(admins.find_identities().await.unwrap(), []);
    }

    /// The table is broken on purpose: nothing else makes only the second writing fail.
    #[sqlx::test(migrator = "crate::database::MIGRATOR")]
    async fn no_user_is_created_when_their_password_cannot_be_stored(pool: PgPool) {
        let admins = PgOrganizationAdminRepository::new(pool.clone());
        sqlx::query("ALTER TABLE credentials ADD CHECK (password_hash = 'none')")
            .execute(&pool)
            .await
            .unwrap();

        let error = admins
            .create_first(&ada(), &password_hash())
            .await
            .unwrap_err();

        assert!(matches!(
            error,
            OrganizationAdminRepositoryError::Storage(_)
        ));
        assert!(!error.to_string().contains("argon2id"), "{error}");
        assert_eq!(credentials_of(&pool, &ada()).await, None);
    }

    /// Whether a transaction waits to lock the table `users` of this database.
    async fn someone_waits_for_the_users(pool: &PgPool) -> bool {
        sqlx::query_scalar(
            "SELECT EXISTS (
                 SELECT FROM pg_locks
                 JOIN pg_database ON pg_database.oid = pg_locks.database
                 WHERE datname = current_database()
                     AND relation = 'users'::regclass
                     AND NOT granted
             )",
        )
        .fetch_one(pool)
        .await
        .unwrap()
    }

    /// The other creation has written its organization admin and not ended yet. It ends
    /// once the one under test waits for it, or after enough reads to see it did not wait.
    #[sqlx::test(migrator = "crate::database::MIGRATOR")]
    async fn a_creation_waits_for_a_simultaneous_one_then_creates_nothing(pool: PgPool) {
        let admins = PgOrganizationAdminRepository::new(pool.clone());
        let mut other = pool.begin().await.unwrap();
        sqlx::query(
            "INSERT INTO users (email, first_name, last_name, role, access_status)
             VALUES ('bob@example.com', 'Bob', 'Martin', 'organization_admin', 'active')",
        )
        .execute(&mut *other)
        .await
        .unwrap();

        let (ada, hash) = (ada(), password_hash());
        let end_the_other = async {
            for _ in 0..500 {
                if someone_waits_for_the_users(&pool).await {
                    break;
                }
            }
            other.commit().await.unwrap();
        };
        let (outcome, ()) = tokio::join!(admins.create_first(&ada, &hash), end_the_other);

        assert_eq!(
            outcome,
            Err(OrganizationAdminRepositoryError::AlreadyExists)
        );
        let found = admins.find_identities().await.unwrap();
        assert_eq!(found.len(), 1);
        assert_eq!(found[0].email.as_str(), "bob@example.com");
    }
}
