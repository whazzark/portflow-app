use axum::Router;
use axum::extract::DefaultBodyLimit;
use axum::routing::{get, post};

use crate::auth::get_session::get_session;
use crate::auth::log_in::log_in;
use crate::state::AppState;

/// What the path of every route of the context starts with. The routes are nested under it
/// and `forbid_storage` reads it, so a route added below is covered.
pub const AUTH_PATH: &str = "/api/auth";

/// The largest body of a login, in bytes. The longest email and password that are read
/// take less than 8 KiB, even when JSON escapes each of their characters.
const MAX_LOGIN_BODY_BYTES: usize = 16 * 1024;

pub fn routes() -> Router<AppState> {
    let routes = Router::new()
        .route(
            "/login",
            post(log_in).layer(DefaultBodyLimit::max(MAX_LOGIN_BODY_BYTES)),
        )
        .route("/me", get(get_session));

    Router::new().nest(AUTH_PATH, routes)
}
