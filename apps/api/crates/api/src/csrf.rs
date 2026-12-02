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
