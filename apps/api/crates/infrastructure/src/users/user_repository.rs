use domain::shared::UserId;
use domain::users::{User, UserEmail, UserRepository, UserRepositoryError};

use crate::database::PgPool;
use crate::users::columns;

/// The users of the table `users`.
#[derive(Debug, Clone)]
pub struct PgUserRepository {
    pool: PgPool,
}

impl PgUserRepository {
    pub fn new(pool: PgPool) -> Self {
        Self { pool }
    }
}

impl UserRepository for PgUserRepository {
    async fn find(&self, id: UserId) -> Result<Option<User>, UserRepositoryError> {
        let row = sqlx::query!(
            "SELECT id, email, first_name, last_name, role, access_status
             FROM users
             WHERE id = $1",
            id.value()
        )
        .fetch_optional(&self.pool)
        .await
        .map_err(|error| UserRepositoryError(error.to_string()))?;

        let Some(row) = row else {
            return Ok(None);
        };
        let user = User {
            id: UserId::new(row.id),
            email: UserEmail::parse(&row.email)
                .map_err(|error| UserRepositoryError(error.to_string()))?,
            first_name: row.first_name,
            last_name: row.last_name,
            role: columns::role(&row.role)
                .map_err(|error| UserRepositoryError(error.to_string()))?,
            access_status: columns::access_status(&row.access_status)
                .map_err(|error| UserRepositoryError(error.to_string()))?,
        };

        Ok(Some(user))
    }
}

#[cfg(test)]
mod tests {
    use domain::users::{Role, UserAccessStatus, UserEmail};

    use super::*;

    const INSERT_USER: &str =
        "INSERT INTO users (email, first_name, last_name, role, access_status)
         VALUES ($1, 'Ada', 'Lovelace', $2, $3) RETURNING id";

    async fn insert_user(
        pool: &PgPool,
        email: &str,
        role: &str,
        access_status: &str,
    ) -> Result<UserId, sqlx::Error> {
        let id: i64 = sqlx::query_scalar(INSERT_USER)
            .bind(email)
            .bind(role)
            .bind(access_status)
            .fetch_one(pool)
            .await?;

        Ok(UserId::new(id))
    }

    #[sqlx::test(migrator = "crate::database::MIGRATOR")]
    async fn a_user_is_found_by_their_identifier(pool: PgPool) {
        let users = PgUserRepository::new(pool.clone());
        let id = insert_user(&pool, "ada@example.com", "operations_lead", "active")
            .await
            .unwrap();
        insert_user(&pool, "bob@example.com", "observer", "active")
            .await
            .unwrap();

        let user = users.find(id).await.unwrap();

        let ada = User {
            id,
            email: UserEmail::parse("ada@example.com").unwrap(),
            first_name: "Ada".to_owned(),
            last_name: "Lovelace".to_owned(),
            role: Role::OperationsLead,
            access_status: UserAccessStatus::Active,
        };
        assert_eq!(user, Some(ada));
    }

    #[sqlx::test(migrator = "crate::database::MIGRATOR")]
    async fn an_unknown_identifier_finds_no_user(pool: PgPool) {
        let users = PgUserRepository::new(pool);

        assert_eq!(users.find(UserId::new(404)).await.unwrap(), None);
    }

    #[sqlx::test(migrator = "crate::database::MIGRATOR")]
    async fn every_role_and_every_user_access_status_is_read(pool: PgPool) {
        let users = PgUserRepository::new(pool.clone());
        let expected = [
            (
                "organization_admin",
                Role::OrganizationAdmin,
                "pending",
                UserAccessStatus::Pending,
            ),
            (
                "operations_admin",
                Role::OperationsAdmin,
                "active",
                UserAccessStatus::Active,
            ),
            (
                "operations_lead",
                Role::OperationsLead,
                "deactivated",
                UserAccessStatus::Deactivated,
            ),
            (
                "observer",
                Role::Observer,
                "cancelled",
                UserAccessStatus::Cancelled,
            ),
        ];

        for (role_text, role, status_text, access_status) in expected {
            let email = format!("{role_text}@example.com").replace('_', "-");
            let id = insert_user(&pool, &email, role_text, status_text)
                .await
                .unwrap();

            let user = users.find(id).await.unwrap().unwrap();

            assert_eq!((user.role, user.access_status), (role, access_status));
        }
    }

    #[sqlx::test(migrator = "crate::database::MIGRATOR")]
    async fn a_user_email_is_unique(pool: PgPool) {
        insert_user(&pool, "ada@example.com", "observer", "active")
            .await
            .unwrap();

        let second = insert_user(&pool, "ada@example.com", "observer", "active").await;

        assert!(
            second
                .unwrap_err()
                .into_database_error()
                .unwrap()
                .is_unique_violation()
        );
    }

    #[sqlx::test(migrator = "crate::database::MIGRATOR")]
    async fn a_user_email_in_another_case_or_with_spaces_around_it_cannot_be_held(pool: PgPool) {
        for email in ["Ada@example.com", " ada@example.com", "ada@example.com "] {
            let refused = insert_user(&pool, email, "observer", "active").await;

            let error = refused.unwrap_err().into_database_error().unwrap();
            assert!(error.is_check_violation(), "{email:?}");
        }
    }
}
