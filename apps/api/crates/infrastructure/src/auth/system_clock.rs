use chrono::{DateTime, Utc};
use domain::auth::Clock;

/// The clock of the machine that runs the API.
#[derive(Debug, Clone, Copy)]
pub struct SystemClock;

impl Clock for SystemClock {
    fn now(&self) -> DateTime<Utc> {
        Utc::now()
    }
}
