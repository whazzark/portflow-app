use axum::Json;

use crate::auth::{AuthenticatedUser, SessionResponse, error_mapping};
use crate::http::problem::{PROBLEM_CONTENT_TYPE, Problem};

/// Read the session
///
/// Who is logged in on this browser, and with which role.
#[utoipa::path(
    get,
    path = "/api/auth/me",
    tag = "auth",
    responses(
        (status = 200, description = "The logged-in user", body = SessionResponse),
        (status = 401, description = "No valid session", body = Problem, content_type = PROBLEM_CONTENT_TYPE,
            example = json!(error_mapping::unauthenticated())),
        (status = 500, description = "Internal error", body = Problem, content_type = PROBLEM_CONTENT_TYPE,
            example = json!(Problem::internal())),
    )
)]
pub async fn get_session(AuthenticatedUser(user): AuthenticatedUser) -> Json<SessionResponse> {
    Json(SessionResponse::from(user))
}
