/// The longest user email, in characters.
const MAX_CHARACTERS: usize = 254;

/// The longest label of a domain name, in characters (RFC 1035).
const MAX_LABEL_CHARACTERS: usize = 63;

/// The characters an email address may have before its `@`, besides letters and digits.
const LOCAL_PART_SYMBOLS: &str = ".!#$%&'*+/=?^_`{|}~-";

/// The email address that identifies a user across Portflow. It is held in lowercase,
/// without the spaces around it, so that two spellings of one address are equal.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct UserEmail(String);

#[derive(Debug, Clone, Copy, PartialEq, Eq, thiserror::Error)]
pub enum UserEmailError {
    #[error("the user email is empty")]
    Empty,
    #[error("the user email is longer than {MAX_CHARACTERS} characters")]
    TooLong,
    #[error("the user email is not an email address")]
    Malformed,
}

impl UserEmail {
    /// Reads what a person typed. The length is checked before the form, so an
    /// over-long text is `TooLong` whatever it holds.
    pub fn parse(input: &str) -> Result<Self, UserEmailError> {
        let trimmed = input.trim();

        if trimmed.is_empty() {
            return Err(UserEmailError::Empty);
        }
        if trimmed.chars().count() > MAX_CHARACTERS {
            return Err(UserEmailError::TooLong);
        }
        if !is_an_email_address(trimmed) {
            return Err(UserEmailError::Malformed);
        }

        Ok(Self(trimmed.to_ascii_lowercase()))
    }

    pub fn as_str(&self) -> &str {
        &self.0
    }
}

/// The rule of the email fields of HTML, which a browser checks too, with one more: the
/// domain has at least two labels, like `example.com`. It accepts ASCII only.
fn is_an_email_address(text: &str) -> bool {
    let Some((local_part, domain)) = text.split_once('@') else {
        return false;
    };
    let labels: Vec<&str> = domain.split('.').collect();

    is_a_local_part(local_part)
        && labels.len() >= 2
        && labels.into_iter().all(is_a_label_of_a_domain)
}

fn is_a_local_part(text: &str) -> bool {
    !text.is_empty()
        && text
            .chars()
            .all(|c| c.is_ascii_alphanumeric() || LOCAL_PART_SYMBOLS.contains(c))
}

fn is_a_label_of_a_domain(text: &str) -> bool {
    !text.is_empty()
        && text.len() <= MAX_LABEL_CHARACTERS
        && !text.starts_with('-')
        && !text.ends_with('-')
        && text.chars().all(|c| c.is_ascii_alphanumeric() || c == '-')
}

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
