//! The extractors of the handlers, whose rejections are problems (ADR 0015).
//!
//! `JsonBody`, `PathParams` and `QueryParams` wrap the extractors of Axum with the same
//! behaviour, except that a rejected body or parameter is returned as a problem instead of
//! the plain text of Axum. A handler takes them, never `axum::Json`, `axum::extract::Path`
//! or `axum::extract::Query` as an argument.
//!
//! `ClientAddress` gives the address of the connection, which the server adds to each
//! request.

use std::net::{IpAddr, SocketAddr};

use axum::extract::rejection::{JsonRejection, PathRejection, QueryRejection};
use axum::extract::{ConnectInfo, FromRequest, FromRequestParts};
use axum::http::request::Parts;

use crate::http::problem::Problem;

/// The JSON body of a request.
#[derive(Debug, FromRequest)]
#[from_request(via(axum::Json), rejection(Problem))]
pub struct JsonBody<T>(pub T);

/// The parameters in the path of a route.
#[derive(Debug, FromRequestParts)]
#[from_request(via(axum::extract::Path), rejection(Problem))]
pub struct PathParams<T>(pub T);

/// The parameters in the query string.
#[derive(Debug, FromRequestParts)]
#[from_request(via(axum::extract::Query), rejection(Problem))]
pub struct QueryParams<T>(pub T);

/// The network address of the connection the request came through. No header is read: a
/// client writes what it wants in `X-Forwarded-For`.
#[derive(Debug, Clone, Copy)]
pub struct ClientAddress(pub IpAddr);

impl<S: Send + Sync> FromRequestParts<S> for ClientAddress {
    type Rejection = Problem;

    async fn from_request_parts(parts: &mut Parts, _state: &S) -> Result<Self, Self::Rejection> {
        let Some(ConnectInfo(client)) = parts.extensions.get::<ConnectInfo<SocketAddr>>() else {
            tracing::error!("the server does not give the address of the connection");
            return Err(Problem::internal());
        };

        // An IPv4 address that comes through an IPv6 socket is written as IPv4.
        Ok(Self(client.ip().to_canonical()))
    }
}

impl From<JsonRejection> for Problem {
    fn from(rejection: JsonRejection) -> Self {
        Problem::rejected(rejection.status(), &rejection.body_text())
    }
}

impl From<PathRejection> for Problem {
    fn from(rejection: PathRejection) -> Self {
        Problem::rejected(rejection.status(), &rejection.body_text())
    }
}

impl From<QueryRejection> for Problem {
    fn from(rejection: QueryRejection) -> Self {
        Problem::rejected(rejection.status(), &rejection.body_text())
    }
}

#[cfg(test)]
mod tests {
    use axum::Router;
    use axum::body::Body;
    use axum::http::{Request, StatusCode, header};
    use axum::routing::{get, post};
    use http_body_util::BodyExt;
    use serde::Deserialize;
    use serde_json::Value;
    use tower::ServiceExt;

    use super::*;
    use crate::http::problem::PROBLEM_CONTENT_TYPE;

    #[derive(Debug, Deserialize)]
    struct Truck {
        #[allow(dead_code)]
        plate: String,
    }

    #[derive(Debug, Deserialize)]
    struct Page {
        #[allow(dead_code)]
        page: u32,
    }

    async fn create_truck(JsonBody(_truck): JsonBody<Truck>) {}
    async fn get_truck(PathParams(_id): PathParams<u32>) {}
    async fn list_trucks(QueryParams(_page): QueryParams<Page>) {}

    /// A router with one route per extractor: the API has no such route yet.
    fn router() -> Router {
        Router::new()
            .route("/trucks", post(create_truck).get(list_trucks))
            .route("/trucks/{id}", get(get_truck))
    }

    /// Calls the router, checks that the response is a problem, and returns it.
    async fn problem_of(request: Request<Body>) -> (StatusCode, Value) {
        let response = router().oneshot(request).await.unwrap();

        let status = response.status();
        assert_eq!(
            response.headers()[header::CONTENT_TYPE],
            PROBLEM_CONTENT_TYPE
        );
        let body = response.into_body().collect().await.unwrap().to_bytes();
        (status, serde_json::from_slice(&body).unwrap())
    }

    fn post_json(body: &'static str) -> Request<Body> {
        Request::post("/trucks")
            .header(header::CONTENT_TYPE, "application/json")
            .body(Body::from(body))
            .unwrap()
    }

    #[tokio::test]
    async fn a_body_that_is_not_json_is_a_problem() {
        let (status, problem) = problem_of(post_json("{not json")).await;

        assert_eq!(status, StatusCode::BAD_REQUEST);
        assert_eq!(problem["status"], 400);
        assert_eq!(problem["code"], "INVALID_REQUEST");
    }

    #[tokio::test]
    async fn a_body_with_a_missing_field_is_a_problem() {
        let (status, problem) = problem_of(post_json("{}")).await;

        assert_eq!(status, StatusCode::UNPROCESSABLE_ENTITY);
        assert_eq!(problem["code"], "INVALID_REQUEST");
    }

    #[tokio::test]
    async fn a_body_without_the_json_content_type_is_a_problem() {
        let request = Request::post("/trucks")
            .body(Body::from(r#"{"plate":"AB-123-CD"}"#))
            .unwrap();

        let (status, problem) = problem_of(request).await;

        assert_eq!(status, StatusCode::UNSUPPORTED_MEDIA_TYPE);
        assert_eq!(problem["code"], "INVALID_REQUEST");
    }

    #[tokio::test]
    async fn a_path_parameter_of_the_wrong_type_is_a_problem() {
        let request = Request::get("/trucks/abc").body(Body::empty()).unwrap();

        let (status, problem) = problem_of(request).await;

        assert_eq!(status, StatusCode::BAD_REQUEST);
        assert_eq!(problem["code"], "INVALID_REQUEST");
    }

    #[tokio::test]
    async fn a_missing_query_parameter_is_a_problem() {
        let request = Request::get("/trucks").body(Body::empty()).unwrap();

        let (status, problem) = problem_of(request).await;

        assert_eq!(status, StatusCode::BAD_REQUEST);
        assert_eq!(problem["code"], "INVALID_REQUEST");
    }

    #[tokio::test]
    async fn an_accepted_request_reaches_the_handler() {
        let response = router()
            .oneshot(post_json(r#"{"plate":"AB-123-CD"}"#))
            .await
            .unwrap();

        assert_eq!(response.status(), StatusCode::OK);
    }
}
