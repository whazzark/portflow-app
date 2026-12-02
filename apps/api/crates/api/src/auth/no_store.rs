use axum::Router;
use axum::extract::Request;
use axum::http::{HeaderValue, header};
use axum::middleware::{self, Next};
use axum::response::Response;

use crate::auth::routes::SESSION_PATH;

/// No cache keeps a response of `/api/session`, the refusals included: they say who is
/// logged in. It wraps the whole router, not the routes of the context: a response written before
/// the request reaches them (CSRF, wrong method) or after a panic carries the header too.
pub fn forbid_storage(routes: Router) -> Router {
    routes.layer(middleware::from_fn(add_no_store))
}

async fn add_no_store(request: Request, next: Next) -> Response {
    let is_the_session = request.uri().path() == SESSION_PATH;
    let mut response = next.run(request).await;

    if is_the_session {
        response
            .headers_mut()
            .insert(header::CACHE_CONTROL, HeaderValue::from_static("no-store"));
    }

    response
}
