use std::fmt;

/// The longest password, in bytes: hashing is never given more than this.
const MAX_BYTES: usize = 1024;

/// A password as a person typed it, not checked yet. Nothing writes it: `Debug` hides it,
/// and only `expose` gives its text.
#[derive(Clone, PartialEq, Eq)]
pub struct Password(String);

#[derive(Debug, Clone, Copy, PartialEq, Eq, thiserror::Error)]
pub enum PasswordError {
    #[error("the password is empty")]
    Empty,
    #[error("the password is longer than {MAX_BYTES} bytes")]
    TooLong,
}

impl Password {
    /// Takes the text exactly as typed: its case and its spaces count.
    pub fn new(input: String) -> Result<Self, PasswordError> {
        if input.is_empty() {
            return Err(PasswordError::Empty);
        }
        if input.len() > MAX_BYTES {
            return Err(PasswordError::TooLong);
        }

        Ok(Self(input))
    }

    /// The text of the password, to hash it or to compare it with a hash.
    pub fn expose(&self) -> &str {
        &self.0
    }
}

impl fmt::Debug for Password {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        formatter.write_str("Password(hidden)")
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_password_is_taken_exactly_as_typed() {
        let password = Password::new(" Correct-Horse ".to_owned()).unwrap();

        assert_eq!(password.expose(), " Correct-Horse ");
    }

    #[test]
    fn a_missing_password_is_empty() {
        let error = Password::new(String::new()).unwrap_err();

        assert_eq!(error, PasswordError::Empty);
    }

    #[test]
    fn a_password_has_1024_bytes_at_most() {
        let longest = "é".repeat(512);
        let too_long = format!("{longest}a");

        assert_eq!(longest.len(), 1024);
        assert!(Password::new(longest).is_ok());
        assert_eq!(Password::new(too_long).unwrap_err(), PasswordError::TooLong);
    }

    #[test]
    fn a_password_is_never_written_by_debug() {
        let password = Password::new("correct-horse".to_owned()).unwrap();

        assert!(!format!("{password:?}").contains("correct-horse"));
    }
}
