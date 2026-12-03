//! HTTP routes, DTOs, the OpenAPI document and the composition root.

pub mod auth;
pub mod health;
pub mod http;
pub mod startup;
pub mod state;

use axum::Router;
use axum::middleware;

use crate::http::{csrf, docs, fallbacks, logging, no_store};
use crate::state::AppState;

/// The whole router of the API, as the binary serves it and the tests call it.
pub fn router(state: AppState) -> Router {
    let routes = Router::new()
        .merge(auth::routes())
        .merge(health::routes())
        .merge(docs::routes(state.clone()))
        // On every route that exists: a feature has nothing to add to be protected.
        .route_layer(middleware::from_fn(csrf::refuse_other_origins))
        .with_state(state);
    logging::log_requests(no_store::forbid_storage(fallbacks::respond_with_problems(
        routes,
    )))
}
