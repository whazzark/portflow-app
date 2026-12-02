#[cfg(test)]
mod tests {
    use super::*;

    fn held(input: &str) -> String {
        UserEmail::parse(input).unwrap().as_str().to_owned()
    }

    fn refusal(input: &str) -> UserEmailError {
        UserEmail::parse(input).unwrap_err()
    }

    #[test]
    fn a_user_email_is_held_in_lowercase() {
        assert_eq!(held("Ada@Example.COM"), "ada@example.com");
    }

    #[test]
    fn a_user_email_is_held_without_the_spaces_around_it() {
        assert_eq!(held("  ada@example.com  "), "ada@example.com");
    }

    #[test]
    fn the_usual_forms_of_an_email_address_are_accepted() {
        for input in [
            "ada.lovelace+port@mail.example.com",
            "o'brien_1@example-port.com",
            "a@b.co",
        ] {
            assert_eq!(held(input), input);
        }
    }

    #[test]
    fn a_missing_user_email_is_empty() {
        assert_eq!(refusal(""), UserEmailError::Empty);
        assert_eq!(refusal("   "), UserEmailError::Empty);
    }

    #[test]
    fn a_text_that_is_not_an_email_address_is_refused() {
        for input in [
            "ada.example.com",
            "ada @example.com",
            "ada@exam ple.com",
            "@example.com",
            "ada@",
            "ada@example",
            "ada@.com",
            "ada@example..com",
            "ada@-example.com",
            "ada@example-.com",
            "ada@example.com.",
            "ada@port@example.com",
            "ada@example_port.com",
            "ada\n@example.com",
        ] {
            assert_eq!(refusal(input), UserEmailError::Malformed, "{input:?}");
        }
    }

    #[test]
    fn a_user_email_has_254_characters_at_most() {
        let longest = format!("{}@example.com", "a".repeat(242));
        let too_long = format!("{}@example.com", "a".repeat(243));

        assert_eq!(longest.len(), 254);
        assert_eq!(held(&longest), longest);
        assert_eq!(refusal(&too_long), UserEmailError::TooLong);
    }

    #[test]
    fn the_spaces_around_a_user_email_do_not_count_in_its_length() {
        let input = format!("{}ada@example.com", " ".repeat(300));

        assert_eq!(held(&input), "ada@example.com");
    }

    #[test]
    fn an_over_long_text_is_too_long_whether_or_not_it_is_an_email_address() {
        assert_eq!(refusal(&"a".repeat(255)), UserEmailError::TooLong);
    }
}
