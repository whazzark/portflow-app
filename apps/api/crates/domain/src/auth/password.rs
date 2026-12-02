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
