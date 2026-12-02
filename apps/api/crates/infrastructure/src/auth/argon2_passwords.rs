use argon2::password_hash::Error as HashError;
use argon2::{Algorithm, Argon2, Params, PasswordHasher, PasswordVerifier, Version};
use domain::auth::{AuthPortError, Password, PasswordHash};

/// The hash of a random password that nobody knows, with the parameters of
/// `Argon2Passwords::hash`: the tests check that they stay the same. It opens nothing,
/// so it is not a secret.
const DUMMY_HASH: &str = "$argon2id$v=19$m=19456,t=2,p=1$qz61NMug2eQAo0Hx+PFhpg$56qm1vBUnqNhgog7IUWwS+8KHfOclnea9X7tN3hJZXk";

/// Passwords hashed with Argon2id. The parameters are the defaults of the crate, the
/// minimum of the OWASP recommendation: 19 MiB of memory, 2 iterations, 1 thread.
#[derive(Debug, Clone, Copy)]
pub struct Argon2Passwords;

impl Argon2Passwords {
    /// Hashes a password with a random salt, to store it.
    pub async fn hash(&self, password: &Password) -> Result<PasswordHash, AuthPortError> {
        let password = password.clone();

        in_the_background(move || {
            let hash = argon2id()
                .hash_password(password.expose().as_bytes())
                .map_err(hashing_failed)?;

            PasswordHash::parse(hash.to_string()).map_err(hashing_failed)
        })
        .await
    }
}

impl domain::auth::PasswordVerifier for Argon2Passwords {
    async fn matches(
        &self,
        password: &Password,
        hash: &PasswordHash,
    ) -> Result<bool, AuthPortError> {
        let password = password.clone();
        let hash = hash.clone();

        in_the_background(move || {
            match argon2id().verify_password(password.expose().as_bytes(), hash.expose()) {
                Ok(()) => Ok(true),
                Err(HashError::PasswordInvalid) => Ok(false),
                Err(error) => Err(hashing_failed(error)),
            }
        })
        .await
    }

    fn dummy_hash(&self) -> Result<PasswordHash, AuthPortError> {
        PasswordHash::parse(DUMMY_HASH.to_owned()).map_err(hashing_failed)
    }
}

fn argon2id() -> Argon2<'static> {
    Argon2::new(Algorithm::Argon2id, Version::V0x13, Params::DEFAULT)
}

/// Runs a computation on the threads that tokio keeps for blocking work: hashing takes
/// tens of milliseconds, during which its thread would serve no other request.
async fn in_the_background<T, F>(computation: F) -> Result<T, AuthPortError>
where
    T: Send + 'static,
    F: FnOnce() -> Result<T, AuthPortError> + Send + 'static,
{
    tokio::task::spawn_blocking(computation)
        .await
        .map_err(|error| AuthPortError::PasswordHashing(error.to_string()))?
}

fn hashing_failed(error: impl std::error::Error) -> AuthPortError {
    AuthPortError::PasswordHashing(error.to_string())
}

#[cfg(test)]
mod tests {
    use domain::auth::PasswordVerifier as _;

    use super::*;

    /// What a stored hash starts with: Argon2id, then the memory in KiB, the iterations
    /// and the parallelism. These are the minimum of the OWASP Password Storage Cheat Sheet.
    const OWASP_MINIMUM: &str = "$argon2id$v=19$m=19456,t=2,p=1$";

    fn password(text: &str) -> Password {
        Password::new(text.to_owned()).unwrap()
    }

    #[tokio::test]
    async fn a_password_is_hashed_with_argon2id_and_the_parameters_of_owasp() {
        let hash = Argon2Passwords
            .hash(&password("correct-horse"))
            .await
            .unwrap();

        assert!(hash.expose().starts_with(OWASP_MINIMUM));
        assert!(!hash.expose().contains("correct-horse"));
    }

    #[tokio::test]
    async fn two_hashes_of_one_password_are_different() {
        let first = Argon2Passwords.hash(&password("correct-horse")).await;
        let second = Argon2Passwords.hash(&password("correct-horse")).await;

        assert_ne!(first.unwrap(), second.unwrap());
    }

    #[tokio::test]
    async fn only_the_exact_password_matches_its_hash() {
        let hash = Argon2Passwords
            .hash(&password("correct-horse"))
            .await
            .unwrap();

        for (typed, expected) in [
            ("correct-horse", true),
            ("Correct-Horse", false),
            (" correct-horse", false),
            ("wrong", false),
        ] {
            let matches = Argon2Passwords.matches(&password(typed), &hash).await;

            assert_eq!(matches.unwrap(), expected, "{typed:?}");
        }
    }

    /// A verification takes the parameters of the hash it is given: with the same ones,
    /// an unknown email costs what a known one costs.
    #[tokio::test]
    async fn the_dummy_hash_has_the_parameters_of_a_real_one_and_can_be_verified() {
        let dummy = Argon2Passwords.dummy_hash().unwrap();

        assert!(dummy.expose().starts_with(OWASP_MINIMUM));
        let matches = Argon2Passwords
            .matches(&password("correct-horse"), &dummy)
            .await;
        assert!(!matches.unwrap());
    }

    #[tokio::test]
    async fn a_hash_that_cannot_be_read_is_an_error_that_does_not_show_it() {
        // The form of a hash, with parts that Argon2 cannot read.
        let text = "$argon2id$v=19$m=19456,t=2,p=1$not-a-salt$not-a-hash";
        let broken = PasswordHash::parse(text.to_owned()).unwrap();

        let error = Argon2Passwords
            .matches(&password("correct-horse"), &broken)
            .await
            .unwrap_err();

        assert!(!error.to_string().contains("not-a-hash"));
        assert!(!error.to_string().contains("not-a-salt"));
        assert!(!error.to_string().contains("correct-horse"));
    }
}
