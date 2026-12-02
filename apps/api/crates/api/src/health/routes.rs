use axum::Router;
use axum::routing::get;

use crate::health::get_health::get_health;
use crate::state::AppState;

pub fn routes() -> Router<AppState> {
    Router::new().route("/api/health", get(get_health))
}
