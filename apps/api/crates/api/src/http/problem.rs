//! The one error body of the API: a problem (RFC 9457) with a stable `code` (ADR 0015).

use axum::Json;
use axum::http::{HeaderValue, StatusCode, header};
use axum::response::{IntoResponse, Response};
use serde::Serialize;
use utoipa::ToSchema;

/// The media type of a problem (RFC 9457).
pub const PROBLEM_CONTENT_TYPE: &str = "application/problem+json";

/// `type` of every problem: the errors are told apart by `code`, not by a page.
const ABOUT_BLANK: &str = "about:blank";

/// The only detail an internal error gives: never its cause.
const INTERNAL_DETAIL: &str = "The server could not handle the request";

/// The stable identifier of an error. The web app maps each value to a label:
/// a value is never renamed or removed without the two issues of a contract change.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, ToSchema)]
#[serde(rename_all = "SCREAMING_SNAKE_CASE")]
pub enum ProblemCode {
    /// No route matches the path.
    NotFound,
    /// The route exists, not with this method.
    MethodNotAllowed,
    /// The body or the parameters of the request were rejected.
    InvalidRequest,
    /// The database does not answer.
    DatabaseUnavailable,
    /// Anything the server did not expect.
    InternalError,
    /// Some fields of the request body are not valid: `errors` names each of them.
    ValidationFailed,
    /// The login is refused. The same for every reason, which stays on the server.
    LoginFailed,
    /// The operation needs a user, and the request carries no valid session.
    Unauthenticated,
}

/// Why a field of the request body is refused. The web app maps each value to a label,
/// shown under the field: a value is never renamed or removed without the two issues of
/// a contract change. A form, or an endpoint that validates a body, adds the code that
/// says its refusal precisely when none does (ADR 0021).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, ToSchema)]
#[serde(rename_all = "SCREAMING_SNAKE_CASE")]
pub enum FieldErrorCode {
    /// The field is missing or empty.
    Required,
    /// The value cannot be read: not a number, not a date.
    InvalidFormat,
    /// The value is outside the range the field accepts.
    OutOfRange,
    /// The value is longer than the field accepts.
    TooLong,
}

/// A field of the request body that is refused, and why.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, ToSchema)]
pub struct FieldError {
    /// A JSON Pointer (RFC 6901) to the field in the request body, such as `/tonnage`.
    pointer: String,
    code: FieldErrorCode,
}

impl FieldError {
    pub fn new(pointer: &str, code: FieldErrorCode) -> Self {
        Self {
            pointer: pointer.to_owned(),
            code,
        }
    }
}

/// The body of every error response of the API.
#[derive(Debug, Serialize, ToSchema)]
pub struct Problem {
    /// Always `about:blank`: `code` identifies the error.
    #[serde(rename = "type")]
    problem_type: String,
    /// The reason phrase of the status code.
    title: String,
    /// The HTTP status code of the response.
    status: u16,
    /// An explanation in English for the developer, never shown to the user.
    detail: String,
    code: ProblemCode,
    /// The refused fields of the request body, when `code` is `VALIDATION_FAILED`.
    #[serde(skip_serializing_if = "Vec::is_empty")]
    #[schema(required = false)]
    errors: Vec<FieldError>,
}

impl Problem {
    pub fn new(status: StatusCode, code: ProblemCode, detail: &str) -> Self {
        Self {
            problem_type: ABOUT_BLANK.to_owned(),
            title: status.canonical_reason().unwrap_or("Error").to_owned(),
            status: status.as_u16(),
            detail: detail.to_owned(),
            code,
            errors: Vec::new(),
        }
    }

    pub fn not_found() -> Self {
        Self::new(
            StatusCode::NOT_FOUND,
            ProblemCode::NotFound,
            "No route matches this path",
        )
    }

    pub fn method_not_allowed() -> Self {
        Self::new(
            StatusCode::METHOD_NOT_ALLOWED,
            ProblemCode::MethodNotAllowed,
            "This route does not accept this method",
        )
    }

    pub fn database_unavailable() -> Self {
        Self::new(
            StatusCode::SERVICE_UNAVAILABLE,
            ProblemCode::DatabaseUnavailable,
            "The database does not answer",
        )
    }

    /// An internal error. It takes no argument on purpose: the cause stays on the server.
    pub fn internal() -> Self {
        Self::new(
            StatusCode::INTERNAL_SERVER_ERROR,
            ProblemCode::InternalError,
            INTERNAL_DETAIL,
        )
    }

    /// A request that changes something and that no page of Portflow sent (`api::http::csrf`).
    pub fn other_origin() -> Self {
        Self::new(
            StatusCode::FORBIDDEN,
            ProblemCode::InvalidRequest,
            "The request does not come from a page of Portflow: its Sec-Fetch-Site header must be same-origin",
        )
    }

    /// Every failed login. It takes no argument on purpose: the reason stays on the server.
    pub fn login_failed() -> Self {
        Self::new(
            StatusCode::UNAUTHORIZED,
            ProblemCode::LoginFailed,
            "The email or the password is incorrect",
        )
    }

    /// Every missing or invalid session.
    pub fn unauthenticated() -> Self {
        Self::new(
            StatusCode::UNAUTHORIZED,
            ProblemCode::Unauthenticated,
            "This operation needs an authenticated session",
        )
    }

    /// A request body whose fields are refused, each named by its pointer (ADR 0021).
    pub fn validation_failed(errors: Vec<FieldError>) -> Self {
        Self {
            errors,
            ..Self::new(
                StatusCode::UNPROCESSABLE_ENTITY,
                ProblemCode::ValidationFailed,
                "Some fields of the request body are not valid",
            )
        }
    }

    /// A body or parameters that an extractor of Axum rejected, with the status code
    /// Axum chose. A rejection that is a fault of the server is an internal error.
    pub fn rejected(status: StatusCode, detail: &str) -> Self {
        if status.is_client_error() {
            Self::new(status, ProblemCode::InvalidRequest, detail)
        } else {
            Self::internal()
        }
    }

    pub fn status(&self) -> StatusCode {
        StatusCode::from_u16(self.status).unwrap_or(StatusCode::INTERNAL_SERVER_ERROR)
    }
}

impl IntoResponse for Problem {
    fn into_response(self) -> Response {
        let mut response = (self.status(), Json(self)).into_response();
        response.headers_mut().insert(
            header::CONTENT_TYPE,
            HeaderValue::from_static(PROBLEM_CONTENT_TYPE),
        );
        response
    }
}

#[cfg(test)]
mod tests {
    use axum::http::{StatusCode, header};
    use axum::response::IntoResponse;
    use http_body_util::BodyExt;
    use serde_json::{Value, json};

    use super::*;

    #[test]
    fn a_problem_has_the_members_of_the_rfc_and_its_code() {
        let problem = Problem::new(
            StatusCode::NOT_FOUND,
            ProblemCode::NotFound,
            "No route matches this path",
        );

        assert_eq!(
            serde_json::to_value(&problem).unwrap(),
            json!({
                "type": "about:blank",
                "title": "Not Found",
                "status": 404,
                "detail": "No route matches this path",
                "code": "NOT_FOUND"
            })
        );
    }

    #[tokio::test]
    async fn a_problem_returns_its_status_code_as_problem_json() {
        let response = Problem::database_unavailable().into_response();

        assert_eq!(response.status(), StatusCode::SERVICE_UNAVAILABLE);
        assert_eq!(
            response.headers()[header::CONTENT_TYPE],
            PROBLEM_CONTENT_TYPE
        );
        let body = response.into_body().collect().await.unwrap().to_bytes();
        let body: Value = serde_json::from_slice(&body).unwrap();
        assert_eq!(body["status"], 503);
        assert_eq!(body["code"], "DATABASE_UNAVAILABLE");
    }

    #[test]
    fn an_internal_error_reveals_no_detail_of_its_cause() {
        let problem = serde_json::to_value(Problem::internal()).unwrap();

        assert_eq!(problem["status"], 500);
        assert_eq!(problem["code"], "INTERNAL_ERROR");
        assert_eq!(problem["detail"], "The server could not handle the request");
    }

    #[test]
    fn a_rejected_request_keeps_the_status_code_of_axum() {
        let problem = Problem::rejected(StatusCode::UNPROCESSABLE_ENTITY, "missing field `name`");
        let problem = serde_json::to_value(problem).unwrap();

        assert_eq!(problem["status"], 422);
        assert_eq!(problem["code"], "INVALID_REQUEST");
        assert_eq!(problem["detail"], "missing field `name`");
    }

    #[test]
    fn a_problem_without_field_errors_has_no_errors_member() {
        let problem = serde_json::to_value(Problem::not_found()).unwrap();

        assert!(problem.get("errors").is_none());
    }

    #[test]
    fn a_failed_validation_names_each_refused_field_of_the_body() {
        let problem = Problem::validation_failed(vec![
            FieldError::new("/tonnage", FieldErrorCode::OutOfRange),
            FieldError::new("/vessel/name", FieldErrorCode::Required),
        ]);

        assert_eq!(problem.status(), StatusCode::UNPROCESSABLE_ENTITY);
        assert_eq!(
            serde_json::to_value(&problem).unwrap(),
            json!({
                "type": "about:blank",
                "title": "Unprocessable Entity",
                "status": 422,
                "detail": "Some fields of the request body are not valid",
                "code": "VALIDATION_FAILED",
                "errors": [
                    { "pointer": "/tonnage", "code": "OUT_OF_RANGE" },
                    { "pointer": "/vessel/name", "code": "REQUIRED" }
                ]
            })
        );
    }

    #[test]
    fn the_field_error_codes_are_written_in_upper_snake_case() {
        let codes = [
            FieldErrorCode::Required,
            FieldErrorCode::InvalidFormat,
            FieldErrorCode::OutOfRange,
            FieldErrorCode::TooLong,
        ]
        .map(|code| serde_json::to_value(code).unwrap());

        assert_eq!(
            codes,
            [
                json!("REQUIRED"),
                json!("INVALID_FORMAT"),
                json!("OUT_OF_RANGE"),
                json!("TOO_LONG")
            ]
        );
    }

    #[test]
    fn a_rejection_that_is_a_fault_of_the_server_is_an_internal_error() {
        let problem = Problem::rejected(StatusCode::INTERNAL_SERVER_ERROR, "Missing extension");
        let problem = serde_json::to_value(problem).unwrap();

        assert_eq!(problem["code"], "INTERNAL_ERROR");
        assert_eq!(problem["detail"], "The server could not handle the request");
    }
}
