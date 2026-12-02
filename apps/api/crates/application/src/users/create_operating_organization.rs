use domain::auth::{AuthPortError, Password, PasswordHasher};
use domain::users::{
    NewUser, OperatingOrganization, OperatingOrganizationRepository,
    OperatingOrganizationRepositoryError, Role, UserAccessStatus, UserEmail,
};

/// Creates the operating organization, its site and its first organization admin, who can
/// log in at once. An organization admin invites the other users, so the first one comes
/// from here. It takes no `CurrentUser`: no user exists yet, and only the seed script calls
/// it, never a route.
#[derive(Debug, Clone)]
pub struct CreateOperatingOrganization<O, P> {
    organizations: O,
    passwords: P,
}

/// The identity of the first organization admin.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct FirstOrganizationAdmin {
    pub email: UserEmail,
    pub first_name: String,
    pub last_name: String,
}

/// What the use case did, when it did not fail.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum OperatingOrganizationCreation {
    Created,
    /// It already existed with the same values: nothing was changed.
    AlreadyDone,
}

#[derive(Debug, PartialEq, Eq, thiserror::Error)]
pub enum CreateOperatingOrganizationError {
    #[error(transparent)]
    Organization(#[from] OperatingOrganizationRepositoryError),
    #[error(transparent)]
    Password(#[from] AuthPortError),
}

impl<O, P> CreateOperatingOrganization<O, P>
where
    O: OperatingOrganizationRepository,
    P: PasswordHasher,
{
    pub fn new(organizations: O, passwords: P) -> Self {
        Self {
            organizations,
            passwords,
        }
    }

    pub async fn execute(
        &self,
        organization: OperatingOrganization,
        admin: FirstOrganizationAdmin,
        password: Password,
    ) -> Result<OperatingOrganizationCreation, CreateOperatingOrganizationError> {
        if self.organizations.find_first().await?.is_some() {
            return Ok(OperatingOrganizationCreation::AlreadyDone);
        }

        let password_hash = self.passwords.hash(&password).await?;
        let admin = NewUser {
            email: admin.email,
            first_name: admin.first_name,
            last_name: admin.last_name,
            role: Role::OrganizationAdmin,
            access_status: UserAccessStatus::Active,
        };
        self.organizations
            .create_first(&organization, &admin, &password_hash)
            .await?;

        Ok(OperatingOrganizationCreation::Created)
    }
}

#[cfg(test)]
mod tests {
    use domain::users::Site;

    use super::*;
    use crate::auth::fakes::hash_of;
    use crate::users::fakes::{Creation, InMemoryOrganization, InstantHasher};

    fn organization(name: &str, site_name: &str) -> OperatingOrganization {
        OperatingOrganization {
            name: name.to_owned(),
            site: Site {
                name: site_name.to_owned(),
            },
        }
    }

    fn admin(email: &str, first_name: &str, last_name: &str) -> FirstOrganizationAdmin {
        FirstOrganizationAdmin {
            email: UserEmail::parse(email).unwrap(),
            first_name: first_name.to_owned(),
            last_name: last_name.to_owned(),
        }
    }

    fn password(text: &str) -> Password {
        Password::new(text.to_owned()).unwrap()
    }

    #[tokio::test]
    async fn it_creates_an_active_organization_admin_with_a_hashed_password() {
        let storage = InMemoryOrganization::default();
        let create = CreateOperatingOrganization::new(storage.clone(), InstantHasher);

        let outcome = create
            .execute(
                organization("Example Port Operations", "Example Site"),
                admin("ada@example.com", "Ada", "Lovelace"),
                password("correct-horse"),
            )
            .await;

        assert_eq!(outcome, Ok(OperatingOrganizationCreation::Created));
        let expected = Creation {
            organization: organization("Example Port Operations", "Example Site"),
            admin: NewUser {
                email: UserEmail::parse("ada@example.com").unwrap(),
                first_name: "Ada".to_owned(),
                last_name: "Lovelace".to_owned(),
                role: Role::OrganizationAdmin,
                access_status: UserAccessStatus::Active,
            },
            password_hash: hash_of("correct-horse"),
        };
        assert_eq!(storage.creation(), Some(expected));
    }

    /// Creates the operating organization of the tests, then runs the use case again with
    /// these values. Returns its outcome, and whether what is stored stayed the same.
    async fn run_again(
        organization_again: OperatingOrganization,
        admin_again: FirstOrganizationAdmin,
        password_again: &str,
    ) -> (
        Result<OperatingOrganizationCreation, CreateOperatingOrganizationError>,
        bool,
    ) {
        let storage = InMemoryOrganization::default();
        let create = CreateOperatingOrganization::new(storage.clone(), InstantHasher);
        create
            .execute(
                organization("Example Port Operations", "Example Site"),
                admin("ada@example.com", "Ada", "Lovelace"),
                password("correct-horse"),
            )
            .await
            .unwrap();
        let before = storage.creation();

        let outcome = create
            .execute(organization_again, admin_again, password(password_again))
            .await;

        (outcome, storage.creation() == before)
    }

    #[tokio::test]
    async fn running_it_again_with_the_same_values_changes_nothing() {
        let (outcome, unchanged) = run_again(
            organization("Example Port Operations", "Example Site"),
            admin("Ada@Example.com", "Ada", "Lovelace"),
            "correct-horse",
        )
        .await;

        assert_eq!(outcome, Ok(OperatingOrganizationCreation::AlreadyDone));
        assert!(unchanged);
    }

    #[tokio::test]
    async fn another_password_is_not_a_different_value_and_replaces_nothing() {
        let (outcome, unchanged) = run_again(
            organization("Example Port Operations", "Example Site"),
            admin("ada@example.com", "Ada", "Lovelace"),
            "battery-staple",
        )
        .await;

        assert_eq!(outcome, Ok(OperatingOrganizationCreation::AlreadyDone));
        assert!(unchanged);
    }
}
