//! Passwords and sessions: hashing, random identifiers and their tables.

mod argon2_passwords;
mod credentials_repository;
mod session_store;
mod storage_failed;

pub use argon2_passwords::Argon2Passwords;
pub use credentials_repository::PgCredentialsRepository;
pub use session_store::PgSessionStore;

pub(crate) use credentials_repository::insert_credentials;
use storage_failed::storage_failed;
