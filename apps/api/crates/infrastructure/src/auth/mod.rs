//! Passwords and sessions: hashing, random identifiers and their tables.

mod argon2_passwords;
mod credentials_repository;
mod session_store;

use domain::auth::AuthPortError;

pub use argon2_passwords::Argon2Passwords;
pub use credentials_repository::PgCredentialsRepository;
pub use session_store::PgSessionStore;

fn storage_failed(error: impl std::error::Error) -> AuthPortError {
    AuthPortError::Storage(error.to_string())
}
