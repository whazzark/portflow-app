//! Who the users are: their identity, their role and their user access status.

mod role;
mod user;
mod user_access_status;
mod user_email;
mod user_repository;

pub use role::Role;
pub use user::User;
pub use user_access_status::UserAccessStatus;
pub use user_email::{UserEmail, UserEmailError};
pub use user_repository::{UserRepository, UserRepositoryError};
