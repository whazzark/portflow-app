use std::fmt;

/// The hash of a password, as it is stored. `Debug` hides it: it is never logged.
#[derive(Clone, PartialEq, Eq)]
pub struct PasswordHash(String);

impl PasswordHash {
    pub fn new(value: String) -> Self {
        Self(value)
    }

    /// The text of the hash, to store it or to verify a password.
    pub fn expose(&self) -> &str {
        &self.0
    }
}

impl fmt::Debug for PasswordHash {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        formatter.write_str("PasswordHash(hidden)")
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const HASH: &str = "$argon2id$v=19$m=19456,t=2,p=1$c2FsdHNhbHQ$aGFzaGhhc2g";

    #[test]
    fn an_argon2id_hash_is_held_as_it_is_stored() {
        let hash = PasswordHash::parse(HASH.to_owned()).unwrap();

        assert_eq!(hash.expose(), HASH);
    }

    #[test]
    fn a_text_that_is_not_an_argon2id_hash_is_refused_without_being_shown() {
        for text in [
            "",
            "correct-horse",
            "$argon2id$",
            "$argon2i$v=19$m=19456,t=2,p=1$c2FsdHNhbHQ$aGFzaGhhc2g",
            "$argon2id$m=19456,t=2,p=1$c2FsdHNhbHQ$aGFzaGhhc2g",
            "$argon2id$v=19$m=19456,t=2,p=1$c2FsdHNhbHQ",
            "$argon2id$v=19$m=19456,t=2,p=1$c2FsdHNhbHQ$",
            "$argon2id$v=19$m=19456,t=2,p=1$$aGFzaGhhc2g",
            "$argon2id$v=19$m=19456,t=2,p=1$c2FsdHNhbHQ$aGFza GhoYXNo",
            "$argon2id$v=19$m=19456,t=2,p=1$c2FsdHNhbHQ$aGFzaGhhc2g$more",
            "x$argon2id$v=19$m=19456,t=2,p=1$c2FsdHNhbHQ$aGFzaGhhc2g",
        ] {
            let error = PasswordHash::parse(text.to_owned()).unwrap_err();

            assert_eq!(error, InvalidPasswordHash, "{text:?}");
        }
        let message = InvalidPasswordHash.to_string();
        assert_eq!(message, "the text is not an Argon2id password hash");
    }

    #[test]
    fn a_password_hash_is_never_written_by_debug() {
        let hash = PasswordHash::parse(HASH.to_owned()).unwrap();

        assert!(!format!("{hash:?}").contains("argon2id"));
    }
}
