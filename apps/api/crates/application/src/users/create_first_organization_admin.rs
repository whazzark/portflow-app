use domain::auth::{AuthPortError, Password, PasswordHasher};
use domain::users::{
    NewUser, OrganizationAdminRepository, OrganizationAdminRepositoryError, Role, UserAccessStatus,
    UserIdentity,
};

/// Creates the first organization admin, active and with their password. An organization
/// admin invites the other users, so the first one cannot be invited.
///
/// It takes no `CurrentUser`: there is no user yet. Only the seed script calls it, never a
/// route.
#[derive(Debug, Clone)]
pub struct CreateFirstOrganizationAdmin<A, P> {
    admins: A,
    passwords: P,
}

/// What the use case did, when it did not fail.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum FirstOrganizationAdmin {
    Created,
    /// An organization admin has the same identity: nothing was changed.
    AlreadyExists,
}

/// No message carries a user email, a name or a password.
#[derive(Debug, PartialEq, Eq, thiserror::Error)]
pub enum CreateFirstOrganizationAdminError {
    #[error(transparent)]
    Storage(#[from] OrganizationAdminRepositoryError),
    #[error(transparent)]
    Password(#[from] AuthPortError),
}

impl<A, P> CreateFirstOrganizationAdmin<A, P>
where
    A: OrganizationAdminRepository,
    P: PasswordHasher,
{
    pub fn new(admins: A, passwords: P) -> Self {
        Self { admins, passwords }
    }

    pub async fn execute(
        &self,
        identity: UserIdentity,
        password: Password,
    ) -> Result<FirstOrganizationAdmin, CreateFirstOrganizationAdminError> {
        let password_hash = self.passwords.hash(&password).await?;
        let admin = NewUser {
            identity,
            role: Role::OrganizationAdmin,
            access_status: UserAccessStatus::Active,
        };
        self.admins.create_first(&admin, &password_hash).await?;

        Ok(FirstOrganizationAdmin::Created)
    }
}

#[cfg(test)]
mod tests {
    use domain::users::UserEmail;

    use super::*;
    use crate::auth::fakes::hash_of;
    use crate::users::fakes::{InMemoryUsers, InstantHasher, StoredUser};

    fn identity(email: &str, first_name: &str, last_name: &str) -> UserIdentity {
        UserIdentity {
            email: UserEmail::parse(email).unwrap(),
            first_name: first_name.to_owned(),
            last_name: last_name.to_owned(),
        }
    }

    /// Ada Lovelace, stored with the password `correct-horse`.
    fn ada(role: Role, access_status: UserAccessStatus) -> StoredUser {
        StoredUser {
            user: NewUser {
                identity: identity("ada@example.com", "Ada", "Lovelace"),
                role,
                access_status,
            },
            password_hash: hash_of("correct-horse"),
        }
    }

    async fn run(
        users: &InMemoryUsers,
        identity: UserIdentity,
        password: &str,
    ) -> Result<FirstOrganizationAdmin, CreateFirstOrganizationAdminError> {
        let create = CreateFirstOrganizationAdmin::new(users.clone(), InstantHasher);

        create
            .execute(identity, Password::new(password.to_owned()).unwrap())
            .await
    }

    #[tokio::test]
    async fn without_an_organization_admin_it_creates_an_active_one_with_their_password() {
        let users = InMemoryUsers::default();

        let outcome = run(
            &users,
            identity("ada@example.com", "Ada", "Lovelace"),
            "correct-horse",
        )
        .await;

        assert_eq!(outcome, Ok(FirstOrganizationAdmin::Created));
        let expected = ada(Role::OrganizationAdmin, UserAccessStatus::Active);
        assert_eq!(users.stored(), [expected]);
    }
}
