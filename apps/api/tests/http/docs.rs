//! The page of `/api/docs`, its files and the contract it serves.

use axum::body::Body;
use axum::http::header::{CONTENT_TYPE, COOKIE, LOCATION};
use axum::http::{Request, StatusCode};
use infrastructure::database::PgPool;
use serde_json::{Value, json};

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

/// The refusal, and nothing else: the whole body is the problem of every missing or invalid
/// session, so it holds no content of the page, of its files or of the contract.
fn assert_refused_without_content(response: &ApiResponse, path: &str) {
    assert_eq!(response.status, StatusCode::UNAUTHORIZED, "{path}");
    assert_eq!(
        response.body,
        json!({
            "type": "about:blank",
            "title": "Unauthorized",
            "status": 401,
            "detail": "This operation needs an authenticated session",
            "code": "UNAUTHENTICATED"
        }),
        "{path}"
    );
    assert!(!response.headers.contains_key(LOCATION), "{path}");
}

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn without_a_session_nothing_of_the_docs_is_given(pool: PgPool) {
    let files = FILES_OF_THE_PAGE.map(|file| format!("/api/docs/{file}"));
    let others = [
        "/api/docs",
        "/api/docs/",
        "/api/docs/index.html",
        "/api/docs/openapi.json",
        "/api/docs/openapi.json/",
        // It does not exist: the refusal does not say so.
        "/api/docs/nope.txt",
    ]
    .map(str::to_owned);

    for path in others.iter().chain(&files) {
        let request = Request::get(path).body(Body::empty()).unwrap();

        let response = call(pool.clone(), request).await;

        assert_refused_without_content(&response, path);
    }
}

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn an_invalid_session_opens_nothing_of_the_docs(pool: PgPool) {
    let never_issued = format!("__Host-portflow_session={}", "0".repeat(64));

    for path in ["/api/docs/", "/api/docs/openapi.json"] {
        let response = get_with_cookie(&pool, path, &never_issued).await;

        assert_refused_without_content(&response, path);
    }
}

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn a_session_that_cannot_be_checked_opens_nothing_of_the_docs(pool: PgPool) {
    let cookie = logged_in_cookie(&pool).await;
    pool.close().await;

    for path in ["/api/docs/", "/api/docs/openapi.json"] {
        let response = get_with_cookie(&pool, path, &cookie).await;

        assert_eq!(response.status, StatusCode::INTERNAL_SERVER_ERROR, "{path}");
        assert_eq!(response.body["code"], "INTERNAL_ERROR", "{path}");
    }
}
