use std::future::Future;

use crate::auth::{AuthPortError, Password, PasswordHash};

/// Hashes a password with a random salt, to store it. A port: `infrastructure` implements
/// it with Argon2id.
pub trait PasswordHasher {
    fn hash(
        &self,
        password: &Password,
    ) -> impl Future<Output = Result<PasswordHash, AuthPortError>> + Send;
}
