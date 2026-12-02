//! The page of `/api/docs`, its files and the contract it serves.

use axum::body::Body;
use axum::http::header::{CONTENT_TYPE, COOKIE, LOCATION};
use axum::http::{Request, StatusCode};
use infrastructure::database::PgPool;
use serde_json::Value;

use crate::session::{log_in, session_cookie};
use crate::support::{ApiResponse, call};
use crate::users::{self, ADA};

/// The contract the web app generates its types from.
const COMMITTED_CONTRACT: &str = include_str!("../../../../packages/contracts/openapi.json");

/// The scripts and styles that the page loads.
const FILES_OF_THE_PAGE: [&str; 5] = [
    "swagger-ui.css",
    "index.css",
    "swagger-ui-bundle.js",
    "swagger-ui-standalone-preset.js",
    "swagger-initializer.js",
];

/// Creates Ada, logs her in and returns the cookie of her session.
async fn logged_in_cookie(pool: &PgPool) -> String {
    users::create(pool, &ADA).await;

    session_cookie(&log_in(pool, ADA.email, ADA.password).await)
}

async fn get_with_cookie(pool: &PgPool, path: &str, cookie: &str) -> ApiResponse {
    let request = Request::get(path)
        .header(COOKIE, cookie)
        .body(Body::empty())
        .unwrap();

    call(pool.clone(), request).await
}

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn the_docs_page_is_served_as_html(pool: PgPool) {
    let cookie = logged_in_cookie(&pool).await;

    let response = get_with_cookie(&pool, "/api/docs/", &cookie).await;

    assert_eq!(response.status, StatusCode::OK);
    let content_type = response.headers[CONTENT_TYPE].to_str().unwrap();
    assert!(content_type.starts_with("text/html"), "{content_type}");
}

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn the_docs_address_without_a_final_slash_redirects_to_the_page(pool: PgPool) {
    let cookie = logged_in_cookie(&pool).await;

    let response = get_with_cookie(&pool, "/api/docs", &cookie).await;

    assert_eq!(response.status, StatusCode::SEE_OTHER);
    assert_eq!(response.headers[LOCATION], "/api/docs/");
}

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn the_contract_served_to_the_docs_page_is_the_committed_one(pool: PgPool) {
    let cookie = logged_in_cookie(&pool).await;

    let response = get_with_cookie(&pool, "/api/docs/openapi.json", &cookie).await;

    assert_eq!(response.status, StatusCode::OK);
    let committed: Value = serde_json::from_str(COMMITTED_CONTRACT).unwrap();
    assert_eq!(response.body, committed);
    assert!(response.body["paths"]["/api/health"]["get"].is_object());
}

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn the_docs_page_gets_its_files_and_the_address_of_the_contract(pool: PgPool) {
    let cookie = logged_in_cookie(&pool).await;

    let page = get_with_cookie(&pool, "/api/docs/", &cookie).await;

    for file in FILES_OF_THE_PAGE {
        assert!(page.text.contains(file), "the page does not load {file}");
        let response = get_with_cookie(&pool, &format!("/api/docs/{file}"), &cookie).await;
        assert_eq!(response.status, StatusCode::OK, "{file}");
    }
    let initializer = get_with_cookie(&pool, "/api/docs/swagger-initializer.js", &cookie).await;
    assert!(initializer.text.contains("\"/api/docs/openapi.json\""));
}

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn an_unknown_file_of_the_docs_page_returns_a_problem(pool: PgPool) {
    let cookie = logged_in_cookie(&pool).await;

    let response = get_with_cookie(&pool, "/api/docs/nope.txt", &cookie).await;

    assert_eq!(response.status, StatusCode::NOT_FOUND);
    assert_eq!(response.body["code"], "NOT_FOUND");
}
