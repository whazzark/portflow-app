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
    #[error("an organization admin already exists, with another identity: nothing was changed")]
    AnotherIdentity,
    #[error("the user email belongs to a user with another role: nothing was changed")]
    AnotherRole,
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

    /// Tries to create the organization admin first, then compares: the repository alone
    /// decides whether one exists, so that two simultaneous runs behave like two successive
    /// ones.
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

        match self.admins.create_first(&admin, &password_hash).await {
            Ok(()) => Ok(FirstOrganizationAdmin::Created),
            Err(OrganizationAdminRepositoryError::AlreadyExists) => {
                self.compare_with_the_existing_ones(&admin.identity).await
            }
            Err(OrganizationAdminRepositoryError::UserEmailTaken) => {
                Err(CreateFirstOrganizationAdminError::AnotherRole)
            }
            Err(error) => Err(error.into()),
        }
    }

    /// The password is not compared: the organization admin may have changed it since.
    async fn compare_with_the_existing_ones(
        &self,
        identity: &UserIdentity,
    ) -> Result<FirstOrganizationAdmin, CreateFirstOrganizationAdminError> {
        let existing = self.admins.find_identities().await?;
        if !existing.contains(identity) {
            return Err(CreateFirstOrganizationAdminError::AnotherIdentity);
        }

        Ok(FirstOrganizationAdmin::AlreadyExists)
    }
}

#[cfg(test)]
mod tests {
    use domain::users::UserEmail;

    use super::*;
    use crate::auth::fakes::hash_of;
    use crate::users::fakes::{InMemoryUsers, InstantHasher, OvertakenHasher, StoredUser};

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

    #[tokio::test]
    async fn running_it_again_with_the_same_identity_changes_nothing_whatever_the_password() {
        for access_status in [
            UserAccessStatus::Pending,
            UserAccessStatus::Active,
            UserAccessStatus::Deactivated,
            UserAccessStatus::Cancelled,
        ] {
            let existing = ada(Role::OrganizationAdmin, access_status);

            for password in ["correct-horse", "battery-staple"] {
                let users = InMemoryUsers::holding(vec![existing.clone()]);

                let outcome = run(
                    &users,
                    identity(" Ada@Example.com ", "Ada", "Lovelace"),
                    password,
                )
                .await;

                assert_eq!(outcome, Ok(FirstOrganizationAdmin::AlreadyExists));
                assert_eq!(users.stored(), [existing.clone()]);
            }
        }
    }

    #[tokio::test]
    async fn the_same_identity_is_looked_for_among_every_organization_admin() {
        let mut bob = ada(Role::OrganizationAdmin, UserAccessStatus::Active);
        bob.user.identity = identity("bob@example.com", "Bob", "Martin");
        let ada = ada(Role::OrganizationAdmin, UserAccessStatus::Active);
        let users = InMemoryUsers::holding(vec![bob, ada.clone()]);

        let outcome = run(&users, ada.user.identity, "correct-horse").await;

        assert_eq!(outcome, Ok(FirstOrganizationAdmin::AlreadyExists));
    }

    #[tokio::test]
    async fn another_identity_than_the_organization_admins_is_refused_and_changes_nothing() {
        for access_status in [UserAccessStatus::Active, UserAccessStatus::Deactivated] {
            let existing = ada(Role::OrganizationAdmin, access_status);

            for other in [
                identity("bob@example.com", "Ada", "Lovelace"),
                identity("ada@example.com", "Bob", "Lovelace"),
                identity("ada@example.com", "Ada", "Martin"),
            ] {
                let users = InMemoryUsers::holding(vec![existing.clone()]);

                let outcome = run(&users, other, "correct-horse").await;

                let expected = Err(CreateFirstOrganizationAdminError::AnotherIdentity);
                assert_eq!(outcome, expected);
                assert_eq!(users.stored(), [existing.clone()]);
            }
        }
    }

    #[tokio::test]
    async fn the_user_email_of_a_user_with_another_role_is_refused_and_changes_nothing() {
        for role in [Role::OperationsAdmin, Role::OperationsLead, Role::Observer] {
            let existing = ada(role, UserAccessStatus::Active);
            let users = InMemoryUsers::holding(vec![existing.clone()]);

            let outcome = run(&users, existing.user.identity.clone(), "correct-horse").await;

            let expected = Err(CreateFirstOrganizationAdminError::AnotherRole);
            assert_eq!(outcome, expected);
            assert_eq!(users.stored(), [existing]);
        }
    }

    /// Both runs see no organization admin, then one creates it before the other.
    #[tokio::test]
    async fn a_run_overtaken_by_another_one_compares_its_identity_with_the_one_created() {
        for (overtaken, expected) in [
            (
                identity("ada@example.com", "Ada", "Lovelace"),
                Ok(FirstOrganizationAdmin::AlreadyExists),
            ),
            (
                identity("bob@example.com", "Bob", "Martin"),
                Err(CreateFirstOrganizationAdminError::AnotherIdentity),
            ),
        ] {
            let created_meanwhile = ada(Role::OrganizationAdmin, UserAccessStatus::Active);
            let users = InMemoryUsers::default();
            let hasher = OvertakenHasher {
                users: users.clone(),
                created_meanwhile: created_meanwhile.clone(),
            };
            let create = CreateFirstOrganizationAdmin::new(users.clone(), hasher);

            let password = Password::new("battery-staple".to_owned()).unwrap();
            let outcome = create.execute(overtaken, password).await;

            assert_eq!(outcome, expected);
            assert_eq!(users.stored(), [created_meanwhile]);
        }
    }
}
