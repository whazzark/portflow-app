use domain::auth::{AuthPortError, Password, PasswordHasher};
use domain::users::{
    NewUser, OperatingOrganization, OperatingOrganizationRepository,
    OperatingOrganizationRepositoryError, Role, UserAccessStatus, UserEmail, UserRepository,
    UserRepositoryError,
};

/// Creates the operating organization, its site and its first organization admin, who can
/// log in at once. An organization admin invites the other users, so the first one comes
/// from here. It takes no `CurrentUser`: no user exists yet, and only the seed script calls
/// it, never a route.
#[derive(Debug, Clone)]
pub struct CreateOperatingOrganization<O, U, P> {
    organizations: O,
    users: U,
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
    /// It says which values are different, never what they are.
    #[error(
        "the operating organization already exists with different values, nothing was changed: {}",
        names_of(.0)
    )]
    DifferentValues(Vec<DifferentValue>),
    #[error(transparent)]
    Organization(#[from] OperatingOrganizationRepositoryError),
    #[error(transparent)]
    User(#[from] UserRepositoryError),
    #[error(transparent)]
    Password(#[from] AuthPortError),
}

/// What is not the same as what is stored.
#[derive(Debug, Clone, Copy, PartialEq, Eq, thiserror::Error)]
pub enum DifferentValue {
    #[error("the name of the operating organization")]
    OrganizationName,
    #[error("the name of the site")]
    SiteName,
    #[error("the identity of the organization admin")]
    AdminIdentity,
}

fn names_of(different: &[DifferentValue]) -> String {
    let names: Vec<String> = different.iter().map(DifferentValue::to_string).collect();

    names.join(", ")
}

impl<O, U, P> CreateOperatingOrganization<O, U, P>
where
    O: OperatingOrganizationRepository,
    U: UserRepository,
    P: PasswordHasher,
{
    pub fn new(organizations: O, users: U, passwords: P) -> Self {
        Self {
            organizations,
            users,
            passwords,
        }
    }

    pub async fn execute(
        &self,
        organization: OperatingOrganization,
        admin: FirstOrganizationAdmin,
        password: Password,
    ) -> Result<OperatingOrganizationCreation, CreateOperatingOrganizationError> {
        if let Some(existing) = self.organizations.find_first().await? {
            let different = self.compare(&existing, &organization, &admin).await?;
            if !different.is_empty() {
                return Err(CreateOperatingOrganizationError::DifferentValues(different));
            }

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

    /// The password is not compared: the organization admin may have changed it since.
    async fn compare(
        &self,
        existing: &OperatingOrganization,
        organization: &OperatingOrganization,
        admin: &FirstOrganizationAdmin,
    ) -> Result<Vec<DifferentValue>, UserRepositoryError> {
        let mut different = Vec::new();

        if existing.name != organization.name {
            different.push(DifferentValue::OrganizationName);
        }
        if existing.site.name != organization.site.name {
            different.push(DifferentValue::SiteName);
        }
        let has_this_identity = self
            .users
            .find_by_email(&admin.email)
            .await?
            .is_some_and(|user| {
                user.first_name == admin.first_name && user.last_name == admin.last_name
            });
        if !has_this_identity {
            different.push(DifferentValue::AdminIdentity);
        }

        Ok(different)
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
        let create =
            CreateOperatingOrganization::new(storage.clone(), storage.clone(), InstantHasher);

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
        let create =
            CreateOperatingOrganization::new(storage.clone(), storage.clone(), InstantHasher);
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

    #[tokio::test]
    async fn running_it_again_with_different_values_changes_nothing_and_says_which_ones() {
        let same_names = organization("Example Port Operations", "Example Site");
        let same_admin = admin("ada@example.com", "Ada", "Lovelace");

        for (organization, admin, expected) in [
            (
                organization("Another Organization", "Example Site"),
                same_admin.clone(),
                vec![DifferentValue::OrganizationName],
            ),
            (
                organization("Example Port Operations", "Another Site"),
                same_admin.clone(),
                vec![DifferentValue::SiteName],
            ),
            (
                same_names.clone(),
                admin("bob@example.com", "Ada", "Lovelace"),
                vec![DifferentValue::AdminIdentity],
            ),
            (
                same_names.clone(),
                admin("ada@example.com", "Bob", "Lovelace"),
                vec![DifferentValue::AdminIdentity],
            ),
            (
                same_names.clone(),
                admin("ada@example.com", "Ada", "Martin"),
                vec![DifferentValue::AdminIdentity],
            ),
            (
                organization("Another Organization", "Another Site"),
                admin("bob@example.com", "Bob", "Martin"),
                vec![
                    DifferentValue::OrganizationName,
                    DifferentValue::SiteName,
                    DifferentValue::AdminIdentity,
                ],
            ),
        ] {
            let (outcome, unchanged) = run_again(organization, admin, "correct-horse").await;

            let error = CreateOperatingOrganizationError::DifferentValues(expected);
            assert_eq!(outcome, Err(error));
            assert!(unchanged);
        }
    }

    #[test]
    fn the_error_of_different_values_names_them() {
        let error = CreateOperatingOrganizationError::DifferentValues(vec![
            DifferentValue::SiteName,
            DifferentValue::AdminIdentity,
        ]);

        assert_eq!(
            error.to_string(),
            "the operating organization already exists with different values, nothing was \
             changed: the name of the site, the identity of the organization admin"
        );
    }
}
