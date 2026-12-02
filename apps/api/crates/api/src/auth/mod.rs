//! `/api/session`: the authenticated session of the browser. `POST` logs in and opens it,
//! `GET` says who is logged in.

mod authenticated_user;
mod dto;
mod error_mapping;
mod security_log;
mod session_cookie;

use application::auth::LogInError;
use axum::extract::{DefaultBodyLimit, Request, State};
use axum::http::{HeaderValue, StatusCode, header};
use axum::middleware::{self, Next};
use axum::response::{AppendHeaders, IntoResponse, Response};
use axum::routing::get;
use axum::{Json, Router};

pub use authenticated_user::AuthenticatedUser;
pub use dto::{LoginRequest, RoleDto, SessionResponse};

use crate::extract::{ClientAddress, JsonBody};
use crate::problem::{FieldError, FieldErrorCode, PROBLEM_CONTENT_TYPE, Problem};
use crate::state::AppState;

const SESSION_PATH: &str = "/api/session";

/// The largest body of a login, in bytes. The longest email and password that are read
/// take less than 8 KiB, even when JSON escapes each of their characters.
const MAX_LOGIN_BODY_BYTES: usize = 16 * 1024;

pub fn routes() -> Router<AppState> {
    Router::new()
        .route(SESSION_PATH, get(get_session).post(log_in))
        .layer(DefaultBodyLimit::max(MAX_LOGIN_BODY_BYTES))
}

/// Log in
///
/// Opens an authenticated session for an active user. The session is held by a cookie,
/// which the browser keeps until it closes. Every refused login returns the same problem,
/// whatever its reason.
///
/// The request must carry `Sec-Fetch-Site: same-origin`, which a browser adds by itself to
/// the requests of a page of Portflow.
#[utoipa::path(
    post,
    path = "/api/session",
    tag = "auth",
    request_body = LoginRequest,
    responses(
        (status = 204, description = "The session is open",
            headers(("Set-Cookie" = String, description = "The session cookie, for the browser only"))),
        (status = 400, description = "The body is not JSON", body = Problem, content_type = PROBLEM_CONTENT_TYPE,
            example = json!(error_mapping::unreadable_login(StatusCode::BAD_REQUEST))),
        (status = 401, description = "The login failed", body = Problem, content_type = PROBLEM_CONTENT_TYPE,
            example = json!(Problem::login_failed())),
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

/// Read the session
///
/// Who is logged in on this browser, and with which role.
#[utoipa::path(
    get,
    path = "/api/session",
    tag = "auth",
    responses(
        (status = 200, description = "The logged-in user", body = SessionResponse),
        (status = 401, description = "No valid session", body = Problem, content_type = PROBLEM_CONTENT_TYPE,
            example = json!(Problem::unauthenticated())),
        (status = 500, description = "Internal error", body = Problem, content_type = PROBLEM_CONTENT_TYPE,
            example = json!(Problem::internal())),
    )
)]
pub async fn get_session(AuthenticatedUser(user): AuthenticatedUser) -> Json<SessionResponse> {
    Json(SessionResponse::from(user))
}

/// No cache keeps a response of `/api/session`, the refusals included: they say who is
/// logged in. It wraps the whole router, not the routes above: a response written before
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
