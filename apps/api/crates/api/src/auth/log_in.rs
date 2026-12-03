use application::auth::LogInError;
use axum::extract::State;
use axum::http::{HeaderMap, StatusCode, header};
use axum::response::{AppendHeaders, IntoResponse, Response};

use crate::auth::{LoginRequest, error_mapping, security_log, session_cookie};
use crate::http::extract::{ClientAddress, JsonBody};
use crate::http::problem::{FieldError, FieldErrorCode, PROBLEM_CONTENT_TYPE, Problem};
use crate::state::AppState;

/// Log in
///
/// Opens an authenticated session for an active user. The session is held by a cookie,
/// which the browser keeps until it closes. Every failed login returns the same problem,
/// whatever its reason.
///
/// The request must carry `Sec-Fetch-Site: same-origin`, which a browser adds by itself to
/// the requests of a page of Portflow.
#[utoipa::path(
    post,
    path = "/api/auth/login",
    tag = "auth",
    request_body = LoginRequest,
    responses(
        (status = 204, description = "The session is open",
            headers(("Set-Cookie" = String, description = "The session cookie, for the browser only"))),
        (status = 400, description = "The body is not JSON", body = Problem, content_type = PROBLEM_CONTENT_TYPE,
            example = json!(error_mapping::unreadable_login(StatusCode::BAD_REQUEST))),
        (status = 401, description = "The login failed", body = Problem, content_type = PROBLEM_CONTENT_TYPE,
            example = json!(error_mapping::login_failed())),
        (status = 403, description = "The request does not come from a page of Portflow", body = Problem, content_type = PROBLEM_CONTENT_TYPE,
            example = json!(Problem::other_origin())),
        (status = 413, description = "The body is too large", body = Problem, content_type = PROBLEM_CONTENT_TYPE,
            example = json!(error_mapping::unreadable_login(StatusCode::PAYLOAD_TOO_LARGE))),
        (status = 415, description = "The body is not sent as JSON", body = Problem, content_type = PROBLEM_CONTENT_TYPE,
            example = json!(error_mapping::unreadable_login(StatusCode::UNSUPPORTED_MEDIA_TYPE))),
        (status = 422, description = "The email or the password is missing, or the email is not an email address \
            (`VALIDATION_FAILED`); or one of them is not a text (`INVALID_REQUEST`)",
            body = Problem, content_type = PROBLEM_CONTENT_TYPE,
            example = json!(Problem::validation_failed(vec![FieldError::new("/email", FieldErrorCode::InvalidFormat)]))),
        (status = 500, description = "Internal error", body = Problem, content_type = PROBLEM_CONTENT_TYPE,
            example = json!(Problem::internal())),
    )
)]
pub async fn log_in(
    State(state): State<AppState>,
    ClientAddress(client_address): ClientAddress,
    headers: HeaderMap,
    body: Result<JsonBody<LoginRequest>, Problem>,
) -> Result<Response, Problem> {
    // The detail of Axum repeats the value it cannot read, which may be the password.
    let JsonBody(credentials) =
        body.map_err(|problem| error_mapping::unreadable_login(problem.status()))?;

    let login = state
        .log_in
        .execute(
            &credentials.email.unwrap_or_default(),
            credentials.password.unwrap_or_default(),
            session_cookie::read(&headers).as_ref(),
        )
        .await;

    match &login {
        Ok(logged_in) => security_log::login_succeeded(client_address, logged_in.user_id),
        Err(LogInError::Failed(failure)) => security_log::login_failed(client_address, *failure),
        // The credentials were not checked: this is not a login to record.
        Err(_) => {}
    }

    let logged_in = login.map_err(error_mapping::login_problem)?;
    let cookie = session_cookie::set(&logged_in.session_identifier);

    Ok((
        StatusCode::NO_CONTENT,
        AppendHeaders([(header::SET_COOKIE, cookie)]),
    )
        .into_response())
}
