use domain::auth::AuthPortError;

/// What the ports return when PostgreSQL, or what it holds, cannot be used.
pub fn storage_failed(error: impl std::error::Error) -> AuthPortError {
    AuthPortError::Storage(error.to_string())
}
