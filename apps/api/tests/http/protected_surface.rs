//! What the API gives without a session. The operations are read from the OpenAPI document, so
//! a new one is checked with nothing to add here.

use axum::body::Body;
use axum::http::{Method, Request, StatusCode};
use infrastructure::database::PgPool;

use crate::session::FETCH_SITE;
use crate::support::call;

/// The only operations that need no session. Adding one is a decision of a spec.
const OPEN_OPERATIONS: [(Method, &str); 2] = [
    (Method::POST, "/api/auth/login"),
    (Method::GET, "/api/health"),
];

/// Each operation of the OpenAPI document: its method and its path, parameters in braces.
fn operations() -> Vec<(Method, String)> {
    let document = serde_json::to_value(api::http::openapi::document()).unwrap();
    let paths = document["paths"].as_object().unwrap();
    let mut operations = Vec::new();

    for (path, item) in paths {
        // The members of a path that are not a method, like `parameters`, have no response.
        for (member, operation) in item.as_object().unwrap() {
            if operation["responses"].is_object() {
                let method = member.to_uppercase().parse().unwrap();
                operations.push((method, path.clone()));
            }
        }
    }

    operations
}

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn without_a_session_only_the_login_and_the_health_are_open(pool: PgPool) {
    let mut open = Vec::new();

    for (method, path) in operations() {
        // With the CSRF proof: the session is the only thing that is missing. A parameter
        // keeps its braces: the session is checked before its value is read.
        let request = Request::builder()
            .method(method.clone())
            .uri(&path)
            .header(FETCH_SITE, "same-origin")
            .body(Body::empty())
            .unwrap();

        let response = call(pool.clone(), request).await;

        let is_refused = response.status == StatusCode::UNAUTHORIZED
            && response.body["code"] == "UNAUTHENTICATED";
        if !is_refused {
            open.push((method, path));
        }
    }

    open.sort_by(|(_, left), (_, right)| left.cmp(right));
    assert_eq!(
        open,
        OPEN_OPERATIONS.map(|(method, path)| (method, path.to_owned())),
        "an operation that needs a session takes `AuthenticatedUser` as its first parameter"
    );
}
