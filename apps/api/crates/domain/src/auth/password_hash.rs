use std::fmt;

/// The Argon2id hash of a password, as it is stored, with its parameters and its salt:
/// `$argon2id$v=19$m=19456,t=2,p=1$<salt>$<hash>`. `Debug` hides it: it is never logged.
#[derive(Clone, PartialEq, Eq)]
pub struct PasswordHash(String);

/// It does not carry the text, which may be a damaged hash.
#[derive(Debug, Clone, Copy, PartialEq, Eq, thiserror::Error)]
#[error("the text is not an Argon2id password hash")]
pub struct InvalidPasswordHash;

impl PasswordHash {
    /// Checks the form of the text. Whether its salt and its hash can be decoded is known
    /// when a password is verified.
    pub fn parse(text: String) -> Result<Self, InvalidPasswordHash> {
        if !is_an_argon2id_hash(&text) {
            return Err(InvalidPasswordHash);
        }

        Ok(Self(text))
    }

    /// The text of the hash, to store it or to verify a password.
    pub fn expose(&self) -> &str {
        &self.0
    }
}

fn is_an_argon2id_hash(text: &str) -> bool {
    let parts: Vec<&str> = text.split('$').collect();
    let ["", "argon2id", version, parameters, salt, hash] = parts.as_slice() else {
        return false;
    };

    version.starts_with("v=")
        && parameters.starts_with("m=")
        && !salt.is_empty()
        && !hash.is_empty()
        && text.chars().all(|c| c.is_ascii_graphic())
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
