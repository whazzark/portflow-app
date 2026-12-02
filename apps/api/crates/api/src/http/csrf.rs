//! The protection against requests that another site makes a browser send (CSRF), on
//! every request that changes something, the login included (ADR 0006).
//!
//! The proof is the header `Sec-Fetch-Site`, which the browser writes itself and which no
//! page can set: `same-origin` says that a page of Portflow sent the request. It exists
//! before any session, and it does not depend on the `Host` header, which the servers of
//! the web app rewrite (`apps/web/vite.config.ts`). A request without it is refused: a
//! client that is not a browser has to send `Sec-Fetch-Site: same-origin`.

use axum::extract::Request;
use axum::http::HeaderName;
use axum::middleware::Next;
use axum::response::{IntoResponse, Response};

use crate::http::problem::Problem;

const SEC_FETCH_SITE: HeaderName = HeaderName::from_static("sec-fetch-site");

/// Lets a request through when it only reads (`GET`, `HEAD`, `OPTIONS`), or when a page of
/// Portflow sent it.
pub async fn refuse_other_origins(request: Request, next: Next) -> Response {
    if request.method().is_safe() || is_from_a_page_of_portflow(&request) {
        return next.run(request).await;
    }

    Problem::other_origin().into_response()
}

fn is_from_a_page_of_portflow(request: &Request) -> bool {
    request
        .headers()
        .get(SEC_FETCH_SITE)
        .is_some_and(|site| site == "same-origin")
}

#[cfg(test)]
mod tests {
    use axum::Router;
    use axum::body::Body;
    use axum::http::{Method, StatusCode};
    use axum::middleware;
    use axum::routing::any;
    use tower::ServiceExt;

    use super::*;

    async fn status_of(method: Method, site: Option<&str>) -> StatusCode {
        let routes = Router::new()
            .route("/trucks", any(|| async { "reached" }))
            .route_layer(middleware::from_fn(refuse_other_origins));
        let mut request = Request::builder().method(method).uri("/trucks");
        if let Some(site) = site {
            request = request.header(SEC_FETCH_SITE, site);
        }

        let response = routes
            .oneshot(request.body(Body::empty()).unwrap())
            .await
            .unwrap();

        response.status()
    }

    #[tokio::test]
    async fn every_method_that_changes_something_needs_the_proof() {
        for method in [Method::POST, Method::PUT, Method::PATCH, Method::DELETE] {
            for site in [None, Some("cross-site"), Some("same-site"), Some("none")] {
                let status = status_of(method.clone(), site).await;

                assert_eq!(status, StatusCode::FORBIDDEN, "{method} {site:?}");
            }
            let status = status_of(method, Some("same-origin")).await;

            assert_eq!(status, StatusCode::OK);
        }
    }

    #[tokio::test]
    async fn a_request_that_only_reads_needs_no_proof() {
        for site in [None, Some("cross-site")] {
            assert_eq!(status_of(Method::GET, site).await, StatusCode::OK);
        }
    }
}
