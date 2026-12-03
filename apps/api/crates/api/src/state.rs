//! Composition root: the only place that chooses the adapter of each port.

use application::auth::{IdentifyCurrentUser, LogIn};
use infrastructure::auth::{Argon2Passwords, PgCredentialsRepository, PgSessionStore, SystemClock};
use infrastructure::database::PgPool;
use infrastructure::users::PgUserRepository;

/// What the routes need: the pool for the health check, and the use cases.
#[derive(Debug, Clone)]
pub struct AppState {
    pub pool: PgPool,
    pub log_in: LogIn<PgCredentialsRepository, Argon2Passwords, PgSessionStore, SystemClock>,
    pub identify_current_user: IdentifyCurrentUser<PgSessionStore, PgUserRepository, SystemClock>,
}

impl AppState {
    pub fn new(pool: PgPool) -> Self {
        let sessions = PgSessionStore::new(pool.clone());

        Self {
            log_in: LogIn::new(
                PgCredentialsRepository::new(pool.clone()),
                Argon2Passwords,
                sessions.clone(),
                SystemClock,
            ),
            identify_current_user: IdentifyCurrentUser::new(
                sessions,
                PgUserRepository::new(pool.clone()),
                SystemClock,
            ),
            pool,
        }
    }
}
