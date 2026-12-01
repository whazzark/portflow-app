use axum::body::Body;
use axum::http::{Request, StatusCode};
use infrastructure::database::PgPool;
use serde_json::json;

use crate::support::{ApiResponse, call};

async fn get_health(pool: PgPool) -> ApiResponse {
    call(
        pool,
        Request::get("/api/health").body(Body::empty()).unwrap(),
    )
    .await
}

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn the_service_is_healthy_when_the_database_responds(pool: PgPool) {
    let response = get_health(pool).await;

    assert_eq!(response.status, StatusCode::OK);
    assert_eq!(response.body, json!({ "status": "up", "database": "up" }));
}

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn the_service_returns_a_problem_when_the_database_does_not_respond(pool: PgPool) {
    pool.close().await;

    let response = get_health(pool).await;

    assert_eq!(response.status, StatusCode::SERVICE_UNAVAILABLE);
    assert_eq!(
        response.body,
        json!({
            "type": "about:blank",
            "title": "Service Unavailable",
            "status": 503,
            "detail": "The database does not answer",
            "code": "DATABASE_UNAVAILABLE"
        })
    );
}
