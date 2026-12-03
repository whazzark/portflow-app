//! `GET /api/docs`: the OpenAPI document in a web page (Swagger UI), to browse and try
//! the API from a browser.
//!
//! The page reads `/api/docs/openapi.json`, built from the same document as
//! `packages/contracts/openapi.json`. These routes are not part of the contract. They need an
//! authenticated session.

use axum::Router;
use axum::http::StatusCode;
use axum::middleware;
use axum::response::{IntoResponse, Response};
use utoipa_swagger_ui::SwaggerUi;

use crate::auth::AuthenticatedUser;
use crate::http::openapi;
use crate::http::problem::Problem;
use crate::state::AppState;

/// The address of the page. Its files and the contract are under it.
pub const DOCS_PATH: &str = "/api/docs";

/// The handlers are those of Swagger UI, so they cannot take an `AuthenticatedUser`: a layer
/// asks for one before it calls any of them, even for a file that does not exist.
pub fn routes(state: AppState) -> Router<AppState> {
    let swagger_ui: Router<AppState> = SwaggerUi::new(DOCS_PATH)
        .url(format!("{DOCS_PATH}/openapi.json"), openapi::document())
        .into();

    swagger_ui
        .layer(middleware::map_response(unknown_file_as_problem))
        .route_layer(middleware::from_extractor_with_state::<AuthenticatedUser, _>(state))
}

/// Swagger UI returns an empty 404 for a file it does not have: make it a problem,
/// like every other error of the API (ADR 0015).
async fn unknown_file_as_problem(response: Response) -> Response {
    if response.status() == StatusCode::NOT_FOUND {
        Problem::not_found().into_response()
    } else {
        response
    }
}
