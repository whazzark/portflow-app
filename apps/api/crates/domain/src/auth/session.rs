use std::fmt;

use chrono::{DateTime, TimeDelta, Utc};

use crate::shared::UserId;

/// How long a session stays open without activity.
const IDLE_LIMIT: TimeDelta = TimeDelta::hours(8);

/// How long a session stays open after the login, whatever its activity.
const ABSOLUTE_LIMIT: TimeDelta = TimeDelta::hours(12);

/// An authenticated session: a browser acts as this user, until the session expires.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Session {
    pub user_id: UserId,
    pub logged_in_at: DateTime<Utc>,
    pub last_activity_at: DateTime<Utc>,
}

impl Session {
    /// The session of a user who logs in now. The login is its first activity.
    pub fn open(user_id: UserId, now: DateTime<Utc>) -> Self {
        Self {
            user_id,
            logged_in_at: now,
            last_activity_at: now,
        }
    }

    /// Renews the session for a request received now, or refuses it when it has expired.
    pub fn record_activity(&mut self, now: DateTime<Utc>) -> Result<(), SessionExpired> {
        let is_idle = now >= self.last_activity_at + IDLE_LIMIT;
        let is_too_old = now >= self.logged_in_at + ABSOLUTE_LIMIT;
        if is_idle || is_too_old {
            return Err(SessionExpired);
        }
        self.last_activity_at = now;

        Ok(())
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, thiserror::Error)]
#[error("the session has expired")]
pub struct SessionExpired;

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
