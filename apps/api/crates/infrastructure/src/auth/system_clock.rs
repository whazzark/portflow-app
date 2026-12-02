use domain::auth::Clock;
use time::OffsetDateTime;

/// The clock of the machine that runs the API.
#[derive(Debug, Clone, Copy)]
pub struct SystemClock;

impl Clock for SystemClock {
    fn now(&self) -> OffsetDateTime {
        OffsetDateTime::now_utc()
    }
}
