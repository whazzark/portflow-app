use axum::Router;
use axum::extract::Request;
use axum::http::{HeaderValue, header};
use axum::middleware::{self, Next};
use axum::response::Response;

use crate::auth::routes::AUTH_PATH;

/// No cache keeps a response of the paths under `AUTH_PATH`, the refusals included: they
/// say who is logged in. It wraps the whole router, not the routes of the context: a
/// response written before the request reaches them (CSRF, wrong method) or after a panic
/// carries the header too.
pub fn forbid_storage(routes: Router) -> Router {
    routes.layer(middleware::from_fn(add_no_store))
}

async fn add_no_store(request: Request, next: Next) -> Response {
    let is_under_auth = request
        .uri()
        .path()
        .strip_prefix(AUTH_PATH)
        .is_some_and(|rest| rest.starts_with('/'));
    let mut response = next.run(request).await;

    if is_under_auth {
        response
            .headers_mut()
            .insert(header::CACHE_CONTROL, HeaderValue::from_static("no-store"));
    }

    response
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
