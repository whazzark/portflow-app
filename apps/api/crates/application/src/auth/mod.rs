//! Opening an authenticated session, and knowing who a session belongs to.

#[cfg(test)]
pub(crate) mod fakes;
mod identify_current_user;
mod log_in;

pub use identify_current_user::{IdentifyCurrentUser, IdentifyCurrentUserError};
pub use log_in::{FailedLogin, LogIn, LogInError, LoggedIn, MalformedField};
