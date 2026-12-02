use domain::auth::PasswordHash;
use domain::users::{
    NewUser, OrganizationAdminRepository, OrganizationAdminRepositoryError, UserIdentity,
};

use crate::database::PgPool;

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
        todo!()
    }

    async fn create_first(
        &self,
        _admin: &NewUser,
        _password_hash: &PasswordHash,
    ) -> Result<(), OrganizationAdminRepositoryError> {
        todo!()
    }
}

#[cfg(test)]
mod tests {
    use domain::auth::{Credentials, CredentialsRepository as _};
    use domain::users::{Role, User, UserAccessStatus, UserEmail, UserRepository as _};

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

    fn bob() -> NewUser {
        let mut bob = ada();
        bob.identity.email = UserEmail::parse("bob@example.com").unwrap();

        bob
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

    #[sqlx::test(migrator = "crate::database::MIGRATOR")]
    async fn simultaneous_creations_create_one_organization_admin(pool: PgPool) {
        let admins = PgOrganizationAdminRepository::new(pool);
        // Both connections are open before the race, so that the two creations overlap.
        let (first, second) = tokio::join!(admins.find_identities(), admins.find_identities());
        assert_eq!((first, second), (Ok(vec![]), Ok(vec![])));

        let (ada, bob, hash) = (ada(), bob(), password_hash());
        let outcomes = tokio::join!(
            admins.create_first(&ada, &hash),
            admins.create_first(&bob, &hash)
        );

        let refused = Err(OrganizationAdminRepositoryError::AlreadyExists);
        assert!(
            outcomes == (Ok(()), refused.clone()) || outcomes == (refused, Ok(())),
            "{outcomes:?}"
        );
        assert_eq!(admins.find_identities().await.unwrap().len(), 1);
    }
}
