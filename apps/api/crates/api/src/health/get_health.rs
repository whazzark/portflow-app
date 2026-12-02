use axum::Json;
use axum::extract::State;
use infrastructure::database;

use crate::health::HealthResponse;
use crate::http::problem::{PROBLEM_CONTENT_TYPE, Problem};
use crate::state::AppState;

/// Health of the service and of its database.
#[utoipa::path(
    get,
    path = "/api/health",
    tag = "health",
    responses(
        (status = 200, description = "The service and its database are up", body = HealthResponse),
        (status = 500, description = "Internal error", body = Problem, content_type = PROBLEM_CONTENT_TYPE,
            example = json!(Problem::internal())),
        (status = 503, description = "The database does not answer", body = Problem, content_type = PROBLEM_CONTENT_TYPE,
            example = json!(Problem::database_unavailable())),
    )
)]
pub async fn get_health(State(state): State<AppState>) -> Result<Json<HealthResponse>, Problem> {
    if database::ping(&state.pool).await {
        Ok(Json(HealthResponse::new(true)))
    } else {
        Err(Problem::database_unavailable())
    }
}
