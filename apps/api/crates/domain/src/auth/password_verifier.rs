use std::future::Future;

use crate::auth::{AuthPortError, Password, PasswordHash};

/// Compares a password with a hash. A port: `infrastructure` implements it with Argon2id.
pub trait PasswordVerifier {
    fn matches(
        &self,
        password: &Password,
        hash: &PasswordHash,
    ) -> impl Future<Output = Result<bool, AuthPortError>> + Send;

    /// The hash to verify when there is no user to verify: it costs what a real one
    /// costs, so that the response time does not say whether the user email exists.
    fn dummy_hash(&self) -> Result<PasswordHash, AuthPortError>;
}
