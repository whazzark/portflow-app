use std::fmt;

use time::OffsetDateTime;

use crate::shared::UserId;

/// An authenticated session: a browser acts as this user.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Session {
    pub user_id: UserId,
    pub logged_in_at: OffsetDateTime,
    pub last_activity_at: OffsetDateTime,
}

impl Session {
    /// The session of a user who logs in now. The login is its first activity.
    pub fn open(user_id: UserId, now: OffsetDateTime) -> Self {
        Self {
            user_id,
            logged_in_at: now,
            last_activity_at: now,
        }
    }
}

/// The secret that stands for a session: whoever presents it acts as its user. It exists
/// only in the cookie of the browser. `Debug` hides it.
#[derive(Clone, PartialEq, Eq)]
pub struct SessionIdentifier(String);

impl SessionIdentifier {
    /// Takes any text, issued by Portflow or not: the store says whether it opens a session.
    pub fn new(value: String) -> Self {
        Self(value)
    }

    /// The text of the identifier, to set the cookie or to look the session up.
    pub fn expose(&self) -> &str {
        &self.0
    }
}

impl fmt::Debug for SessionIdentifier {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        formatter.write_str("SessionIdentifier(hidden)")
    }
}
