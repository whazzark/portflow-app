use domain::shared::UserId;
use domain::users::{User, UserEmail, UserRepository, UserRepositoryError};
use sqlx::types::Uuid;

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

/// A row of the table `users`.
struct UserRow {
    id: Uuid,
    email: String,
    first_name: String,
    last_name: String,
    role: String,
    access_status: String,
}

impl UserRow {
    fn into_user(self) -> Result<User, UserRepositoryError> {
        Ok(User {
            id: UserId::new(self.id),
            email: UserEmail::parse(&self.email).map_err(read_failed)?,
            first_name: self.first_name,
            last_name: self.last_name,
            role: columns::role(&self.role).map_err(read_failed)?,
            access_status: columns::access_status(&self.access_status).map_err(read_failed)?,
        })
    }
}

impl UserRepository for PgUserRepository {
    async fn find(&self, id: UserId) -> Result<Option<User>, UserRepositoryError> {
        let row = sqlx::query_as!(
            UserRow,
            "SELECT id, email, first_name, last_name, role, access_status
             FROM users
             WHERE id = $1",
            id.value()
        )
        .fetch_optional(&self.pool)
        .await
        .map_err(read_failed)?;

        row.map(UserRow::into_user).transpose()
    }

    async fn find_by_email(&self, email: &UserEmail) -> Result<Option<User>, UserRepositoryError> {
        let row = sqlx::query_as!(
            UserRow,
            "SELECT id, email, first_name, last_name, role, access_status
             FROM users
             WHERE email = $1",
            email.as_str()
        )
        .fetch_optional(&self.pool)
        .await
        .map_err(read_failed)?;

        row.map(UserRow::into_user).transpose()
    }
}

fn read_failed(error: impl std::error::Error) -> UserRepositoryError {
    UserRepositoryError(error.to_string())
}

#[cfg(test)]
mod tests {
    use domain::users::{Role, UserAccessStatus, UserEmail};

    use crate::test_support::{insert_user, try_insert_user};

    use super::*;

    #[sqlx::test(migrator = "crate::database::MIGRATOR")]
    async fn a_user_is_found_by_their_identifier(pool: PgPool) {
        let users = PgUserRepository::new(pool.clone());
        let id = try_insert_user(&pool, "ada@example.com", "operations_lead", "active")
            .await
            .unwrap();
        try_insert_user(&pool, "bob@example.com", "observer", "active")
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

        assert_eq!(users.find(UserId::new(Uuid::nil())).await.unwrap(), None);
    }

    #[sqlx::test(migrator = "crate::database::MIGRATOR")]
    async fn a_user_is_found_by_their_user_email(pool: PgPool) {
        let users = PgUserRepository::new(pool.clone());
        insert_user(&pool, "bob@example.com", "active").await;
        let ada = insert_user(&pool, "ada@example.com", "active").await;

        let found = users
            .find_by_email(&UserEmail::parse("Ada@Example.com").unwrap())
            .await
            .unwrap();
        let unknown = users
            .find_by_email(&UserEmail::parse("nobody@example.com").unwrap())
            .await
            .unwrap();

        assert_eq!(found, users.find(ada).await.unwrap());
        assert_eq!(found.unwrap().id, ada);
        assert_eq!(unknown, None);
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
            let id = try_insert_user(&pool, &email, role_text, status_text)
                .await
                .unwrap();

            let user = users.find(id).await.unwrap().unwrap();

            assert_eq!((user.role, user.access_status), (role, access_status));
        }
    }

    #[sqlx::test(migrator = "crate::database::MIGRATOR")]
    async fn a_user_email_is_unique(pool: PgPool) {
        try_insert_user(&pool, "ada@example.com", "observer", "active")
            .await
            .unwrap();

        let second = try_insert_user(&pool, "ada@example.com", "observer", "active").await;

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
            let refused = try_insert_user(&pool, email, "observer", "active").await;

            let error = refused.unwrap_err().into_database_error().unwrap();
            assert!(error.is_check_violation(), "{email:?}");
        }
    }

    #[sqlx::test(migrator = "crate::database::MIGRATOR")]
    async fn postgresql_gives_each_user_a_version_7_uuid(pool: PgPool) {
        // As text, so that the test does not depend on the type that the code reads.
        let insert = "INSERT INTO users (email, first_name, last_name, role, access_status)
             VALUES ('ada@example.com', 'Ada', 'Lovelace', 'observer', 'active')
             RETURNING id::text";

        let id: String = sqlx::query_scalar(insert).fetch_one(&pool).await.unwrap();

        let groups: Vec<&str> = id.split('-').collect();
        assert_eq!(
            groups.iter().map(|g| g.len()).collect::<Vec<_>>(),
            [8, 4, 4, 4, 12]
        );
        // The third group starts with the version.
        assert!(groups[2].starts_with('7'), "{id}");
    }
}
