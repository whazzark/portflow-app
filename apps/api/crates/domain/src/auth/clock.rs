use chrono::{DateTime, Utc};

/// What time it is. A port: `infrastructure` implements it with the clock of the system, and
/// the tests with a time they choose, so that nothing has to wait.
pub trait Clock {
    fn now(&self) -> DateTime<Utc>;
}
