//! How a user proves who they are, and the authenticated session they get.

mod auth_port_error;
mod clock;
mod credentials;
mod credentials_repository;
mod current_user;
mod password;
mod password_hash;
mod password_hasher;
mod password_verifier;
mod session;
mod session_store;

pub use auth_port_error::AuthPortError;
pub use clock::Clock;
pub use credentials::Credentials;
pub use credentials_repository::CredentialsRepository;
pub use current_user::CurrentUser;
pub use password::{Password, PasswordError};
pub use password_hash::{InvalidPasswordHash, PasswordHash};
pub use password_hasher::PasswordHasher;
pub use password_verifier::PasswordVerifier;
pub use session::{Session, SessionExpired, SessionIdentifier};
pub use session_store::SessionStore;
