use axum::Router;
use axum::extract::Request;
use axum::http::{HeaderValue, header};
use axum::middleware::{self, Next};
use axum::response::Response;

use crate::auth::AUTH_PATH;
use crate::http::docs::DOCS_PATH;

/// No cache keeps the responses that depend on the session, the refusals included: those of
/// `/api/auth` say who is logged in, those of `/api/docs` are for a logged-in user only (ADR
/// 0038). It wraps the whole router, not the routes of these paths: a response written before
/// the request reaches them (CSRF, wrong method) or after a panic carries the header too.
pub fn forbid_storage(routes: Router) -> Router {
    routes.layer(middleware::from_fn(add_no_store))
}

async fn add_no_store(request: Request, next: Next) -> Response {
    let is_storage_forbidden = is_storage_forbidden(request.uri().path());
    let mut response = next.run(request).await;

    if is_storage_forbidden {
        response
            .headers_mut()
            .insert(header::CACHE_CONTROL, HeaderValue::from_static("no-store"));
    }

    response
}

/// `/api/docs` itself redirects to the page; `/api/auth` itself is not a route.
fn is_storage_forbidden(path: &str) -> bool {
    path == DOCS_PATH || is_below(path, DOCS_PATH) || is_below(path, AUTH_PATH)
}

/// `/api/docs/openapi.json` is below `/api/docs`; `/api/docsearch` is not.
fn is_below(path: &str, parent: &str) -> bool {
    path.strip_prefix(parent)
        .is_some_and(|rest| rest.starts_with('/'))
}

#[cfg(test)]
mod tests {
    use axum::body::Body;
    use axum::http::StatusCode;
    use axum::routing::get;
    use tower::ServiceExt;

    use super::*;
    use crate::http::fallbacks::respond_with_problems;

    async fn panicking_handler() {
        panic!("the handler panics");
    }

    /// No route of the API panics on demand: these two stand for one of each path.
    #[tokio::test]
    async fn the_response_after_a_panic_may_not_be_stored() {
        for path in ["/api/auth/panic", "/api/docs/panic"] {
            let routes = Router::new().route(path, get(panicking_handler));
            let request = Request::get(path).body(Body::empty()).unwrap();

            let response = forbid_storage(respond_with_problems(routes))
                .oneshot(request)
                .await
                .unwrap();

            assert_eq!(response.status(), StatusCode::INTERNAL_SERVER_ERROR);
            let cache_control = response.headers().get(header::CACHE_CONTROL);
            assert!(
                cache_control.is_some_and(|value| value == "no-store"),
                "{path} has {cache_control:?}"
            );
        }
    }
}
