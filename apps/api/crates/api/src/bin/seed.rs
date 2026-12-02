//! The seed script: creates the first organization admin, who invites the other users.
//!
//! Reads `DATABASE_URL`, `LOG_FORMAT`, `RUST_LOG` and the four variables below from the
//! environment, or from the `.env` file of the repository. It takes no argument, so that
//! nothing personal stays in the history of a shell, and logs none of the values. The
//! migrations must be applied.
//!
//! It exits with 0 when it created the organization admin, or when one already has the same
//! identity; with 1 in every other case, and then it has changed nothing.

use std::process::ExitCode;

use api::startup::{self, MissingVariable};
use application::users::{
    CreateFirstOrganizationAdmin, CreateFirstOrganizationAdminError, FirstOrganizationAdmin,
};
use domain::auth::{Password, PasswordError};
use domain::users::{UserEmail, UserEmailError, UserIdentity};
use infrastructure::auth::Argon2Passwords;
use infrastructure::database::{self, DatabaseError};
use infrastructure::users::PgOrganizationAdminRepository;

const EMAIL: &str = "SEED_ORGANIZATION_ADMIN_EMAIL";
const FIRST_NAME: &str = "SEED_ORGANIZATION_ADMIN_FIRST_NAME";
const LAST_NAME: &str = "SEED_ORGANIZATION_ADMIN_LAST_NAME";
const PASSWORD: &str = "SEED_ORGANIZATION_ADMIN_PASSWORD";

/// No message carries the value of a variable.
#[derive(Debug, thiserror::Error)]
enum SeedError {
    #[error(transparent)]
    MissingVariable(#[from] MissingVariable),
    #[error("{EMAIL} cannot be used: {0}")]
    Email(#[from] UserEmailError),
    #[error("{PASSWORD} cannot be used: {0}")]
    Password(#[from] PasswordError),
    #[error(transparent)]
    Database(#[from] DatabaseError),
    #[error(transparent)]
    Creation(#[from] CreateFirstOrganizationAdminError),
}

#[tokio::main]
async fn main() -> ExitCode {
    if startup::start().is_err() {
        return ExitCode::FAILURE;
    }

    startup::exit_code(seed().await)
}

async fn seed() -> Result<(), SeedError> {
    let identity = UserIdentity {
        email: UserEmail::parse(&startup::variable(EMAIL)?)?,
        first_name: startup::variable(FIRST_NAME)?,
        last_name: startup::variable(LAST_NAME)?,
    };
    let password = Password::new(startup::variable(PASSWORD)?)?;
    let pool = database::connect(&startup::variable("DATABASE_URL")?)?;

    let create = CreateFirstOrganizationAdmin::new(
        PgOrganizationAdminRepository::new(pool),
        Argon2Passwords,
    );
    match create.execute(identity, password).await? {
        FirstOrganizationAdmin::Created => tracing::info!("first organization admin created"),
        FirstOrganizationAdmin::AlreadyExists => {
            tracing::info!("the organization admin already exists: nothing was changed");
        }
    }

    Ok(())
}
