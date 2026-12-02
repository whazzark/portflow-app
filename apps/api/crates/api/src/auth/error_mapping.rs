//! The errors of the `auth` context, as problems.

use std::fmt::Display;

use application::auth::{LogInError, MalformedField};
use axum::http::StatusCode;

use crate::http::problem::{FieldError, FieldErrorCode, Problem, ProblemCode};

/// A body that is not a login request, with the status code Axum chose.
pub fn unreadable_login(status: StatusCode) -> Problem {
    Problem::rejected(status, "The body is not a login request")
}

/// Every failed login. It takes no argument on purpose: the reason stays on the server.
pub(super) fn login_failed() -> Problem {
    Problem::new(
        StatusCode::UNAUTHORIZED,
        ProblemCode::LoginFailed,
        "The email or the password is incorrect",
    )
}

/// Every missing or invalid session.
pub(super) fn unauthenticated() -> Problem {
    Problem::new(
        StatusCode::UNAUTHORIZED,
        ProblemCode::Unauthenticated,
        "This operation needs an authenticated session",
    )
}

pub fn login_problem(error: LogInError) -> Problem {
    match error {
        LogInError::Malformed(fields) => {
            Problem::validation_failed(fields.into_iter().map(field_error).collect())
        }
        LogInError::TooLong | LogInError::Failed(_) => login_failed(),
        LogInError::Unexpected(error) => unexpected(error),
    }
}

fn field_error(field: MalformedField) -> FieldError {
    match field {
        MalformedField::EmailMissing => FieldError::new("/email", FieldErrorCode::Required),
        MalformedField::EmailInvalid => FieldError::new("/email", FieldErrorCode::InvalidFormat),
        MalformedField::PasswordMissing => FieldError::new("/password", FieldErrorCode::Required),
    }
}

/// A technical error. It stops here, so it is logged here.
pub fn unexpected(error: impl Display) -> Problem {
    tracing::error!(%error, "authentication failed unexpectedly");

    Problem::internal()
}
