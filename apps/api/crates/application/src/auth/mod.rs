//! Opening an authenticated session, and knowing who a session belongs to.

#[cfg(test)]
mod fakes;
mod log_in;

pub use log_in::{FailedLogin, LogIn, LogInError, LoggedIn, MalformedField};
