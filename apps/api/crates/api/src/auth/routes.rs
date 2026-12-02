use axum::Router;
use axum::extract::DefaultBodyLimit;
use axum::routing::get;

use crate::auth::get_session::get_session;
use crate::auth::log_in::log_in;
use crate::state::AppState;

pub const SESSION_PATH: &str = "/api/session";

/// The largest body of a login, in bytes. The longest email and password that are read
/// take less than 8 KiB, even when JSON escapes each of their characters.
const MAX_LOGIN_BODY_BYTES: usize = 16 * 1024;

pub fn routes() -> Router<AppState> {
    Router::new()
        .route(SESSION_PATH, get(get_session).post(log_in))
        .layer(DefaultBodyLimit::max(MAX_LOGIN_BODY_BYTES))
}
