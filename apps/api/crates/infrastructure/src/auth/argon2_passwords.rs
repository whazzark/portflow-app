#[cfg(test)]
mod tests {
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
        let dummy = Argon2Passwords.dummy_hash();

        assert!(dummy.expose().starts_with(OWASP_MINIMUM));
        let matches = Argon2Passwords
            .matches(&password("correct-horse"), &dummy)
            .await;
        assert!(!matches.unwrap());
    }

    #[tokio::test]
    async fn a_hash_that_cannot_be_read_is_an_error_that_does_not_show_it() {
        let broken = PasswordHash::new("not-a-hash".to_owned());

        let error = Argon2Passwords
            .matches(&password("correct-horse"), &broken)
            .await
            .unwrap_err();

        assert!(!error.to_string().contains("not-a-hash"));
        assert!(!error.to_string().contains("correct-horse"));
    }
}
