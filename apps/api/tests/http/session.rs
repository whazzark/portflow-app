//! Logging in, and reading who is logged in.

use axum::body::Body;
use axum::http::header::{CACHE_CONTROL, CONTENT_TYPE, COOKIE, SET_COOKIE};
use axum::http::{HeaderMap, HeaderValue, Request, StatusCode};
use infrastructure::database::PgPool;
use serde_json::{Value, json};

use crate::support::{ApiResponse, call};
use crate::users::{self, ADA, BOB, TestUser};

/// What a browser sends with a request that a page of Portflow makes: the CSRF proof.
const FETCH_SITE: &str = "sec-fetch-site";

pub fn login_request(body: &Value) -> Request<Body> {
    login_request_with_text(body.to_string())
}

/// A login whose body may not be JSON.
fn login_request_with_text(body: String) -> Request<Body> {
    Request::post("/api/auth/login")
        .header(CONTENT_TYPE, "application/json")
        .header(FETCH_SITE, "same-origin")
        .body(Body::from(body))
        .unwrap()
}

pub async fn log_in(pool: &PgPool, email: &str, password: &str) -> ApiResponse {
    let body = json!({ "email": email, "password": password });

    call(pool.clone(), login_request(&body)).await
}

/// Reads the session representation with the cookies of a browser.
pub async fn read_session(pool: &PgPool, cookie: &str) -> ApiResponse {
    let request = Request::get("/api/auth/me")
        .header(COOKIE, cookie)
        .body(Body::empty())
        .unwrap();

    call(pool.clone(), request).await
}

/// The `name=value` of the cookie that a response sets: what the browser sends back.
pub fn session_cookie(response: &ApiResponse) -> String {
    let set_cookie = response.headers[SET_COOKIE].to_str().unwrap();
    let (cookie, _attributes) = set_cookie.split_once(';').unwrap();

    cookie.to_owned()
}

fn assert_failed_login(response: &ApiResponse) {
    assert_eq!(response.status, StatusCode::UNAUTHORIZED);
    assert_eq!(response.body["code"], "LOGIN_FAILED");
    assert!(!response.headers.contains_key(SET_COOKIE));
}

fn assert_unauthenticated(response: &ApiResponse) {
    assert_eq!(response.status, StatusCode::UNAUTHORIZED);
    assert_eq!(response.body["code"], "UNAUTHENTICATED");
    assert_eq!(response.headers[CACHE_CONTROL], "no-store");
}

/// Ada logs in on a browser that already holds a cookie, and gets this one.
async fn log_in_again(pool: &PgPool, cookie: &str) -> String {
    let body = json!({ "email": "ada@example.com", "password": "correct-horse" });
    let mut request = login_request(&body);
    request
        .headers_mut()
        .insert(COOKIE, cookie.parse().unwrap());

    session_cookie(&call(pool.clone(), request).await)
}

/// Moves the dates of every session back by a PostgreSQL interval, as if this time had
/// passed. An HTTP test cannot set the clock of the API.
async fn let_pass(pool: &PgPool, since_login: &str, since_last_activity: &str) {
    sqlx::query(
        "UPDATE sessions
         SET logged_in_at = logged_in_at - $1::interval,
             last_activity_at = last_activity_at - $2::interval",
    )
    .bind(since_login)
    .bind(since_last_activity)
    .execute(pool)
    .await
    .unwrap();
}

// --- Story 1: log in with a user email and a password

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn the_session_cookie_lasts_only_as_long_as_the_browser_keeps_it(pool: PgPool) {
    users::create(&pool, &ADA).await;

    let response = log_in(&pool, "ada@example.com", "correct-horse").await;

    assert_eq!(response.status, StatusCode::NO_CONTENT);
    assert_eq!(response.body, Value::Null);
    assert_eq!(response.headers[CACHE_CONTROL], "no-store");
    assert_eq!(response.headers.get_all(SET_COOKIE).iter().count(), 1);
    let set_cookie = response.headers[SET_COOKIE].to_str().unwrap();
    let mut attributes: Vec<&str> = set_cookie.split("; ").skip(1).collect();
    attributes.sort_unstable();
    // No `Domain`, no `Expires` and no `Max-Age`.
    assert_eq!(attributes, ["HttpOnly", "Path=/", "SameSite=Lax", "Secure"]);
}

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn the_session_representation_names_the_logged_in_user_and_only_them(pool: PgPool) {
    users::create(&pool, &BOB).await;
    users::create(&pool, &ADA).await;
    let login = log_in(&pool, "ada@example.com", "correct-horse").await;

    let response = read_session(&pool, &session_cookie(&login)).await;

    assert_eq!(response.status, StatusCode::OK);
    assert_eq!(response.headers[CACHE_CONTROL], "no-store");
    assert_eq!(
        response.body,
        json!({ "first_name": "Ada", "last_name": "Lovelace", "role": "operations_lead" })
    );
}

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn the_session_representation_names_each_role(pool: PgPool) {
    for (email, role) in [
        ("admin@example.com", "organization_admin"),
        ("operations@example.com", "operations_admin"),
        ("lead@example.com", "operations_lead"),
        ("observer@example.com", "observer"),
    ] {
        users::create(&pool, &TestUser { email, role, ..ADA }).await;
        let login = log_in(&pool, email, "correct-horse").await;

        let response = read_session(&pool, &session_cookie(&login)).await;

        assert_eq!(response.body["role"], role);
    }
}

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn without_a_session_the_session_representation_is_refused(pool: PgPool) {
    let request = Request::get("/api/auth/me").body(Body::empty()).unwrap();

    let response = call(pool, request).await;

    assert_unauthenticated(&response);
}

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn the_session_is_found_among_the_other_cookies_of_the_browser(pool: PgPool) {
    users::create(&pool, &ADA).await;
    let login = log_in(&pool, "ada@example.com", "correct-horse").await;
    let cookies = format!("theme=dark; {}; other", session_cookie(&login));

    let response = read_session(&pool, &cookies).await;

    assert_eq!(response.status, StatusCode::OK);
}

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn every_login_creates_a_new_session_identifier(pool: PgPool) {
    users::create(&pool, &ADA).await;
    let first = session_cookie(&log_in(&pool, "ada@example.com", "correct-horse").await);
    let (name, _value) = first.split_once('=').unwrap();
    let never_issued = format!("{name}={}", "0".repeat(64));
    let mut request = login_request(&json!({
        "email": "ada@example.com",
        "password": "correct-horse"
    }));
    request
        .headers_mut()
        .insert(COOKIE, never_issued.parse().unwrap());

    let second = session_cookie(&call(pool.clone(), request).await);

    assert_ne!(second, never_issued);
    assert_ne!(second, first);
    assert_eq!(read_session(&pool, &second).await.status, StatusCode::OK);
    assert_unauthenticated(&read_session(&pool, &never_issued).await);
}

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn a_login_without_the_csrf_proof_is_refused(pool: PgPool) {
    users::create(&pool, &ADA).await;
    let body = json!({ "email": "ada@example.com", "password": "correct-horse" });

    for proof in [None, Some("cross-site"), Some("same-site"), Some("none")] {
        let mut request = login_request(&body);
        request.headers_mut().remove(FETCH_SITE);
        if let Some(proof) = proof {
            request
                .headers_mut()
                .insert(FETCH_SITE, proof.parse().unwrap());
        }

        let response = call(pool.clone(), request).await;

        assert_eq!(response.status, StatusCode::FORBIDDEN, "{proof:?}");
        assert_eq!(response.body["code"], "INVALID_REQUEST");
        assert!(!response.headers.contains_key(SET_COOKIE));
    }

    // Read from the table: a session whose cookie is not sent cannot be seen otherwise.
    let sessions: i64 = sqlx::query_scalar("SELECT count(*) FROM sessions")
        .fetch_one(&pool)
        .await
        .unwrap();
    assert_eq!(sessions, 0);
}

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn an_over_long_email_or_password_gets_the_failed_login_outcome(pool: PgPool) {
    users::create(&pool, &ADA).await;
    let long_email = format!("{}@example.com", "a".repeat(243));
    let long_password = "a".repeat(1025);

    let wrong_password = log_in(&pool, "ada@example.com", "wrong").await;
    let email_too_long = log_in(&pool, &long_email, "correct-horse").await;
    let password_too_long = log_in(&pool, "ada@example.com", &long_password).await;

    assert_failed_login(&email_too_long);
    assert_same_outcome(&email_too_long, &wrong_password);
    assert_same_outcome(&password_too_long, &wrong_password);
}

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn an_over_sized_body_is_rejected_before_it_is_read(pool: PgPool) {
    // It is not JSON either: the size is refused first.
    let request = login_request_with_text("a".repeat(17 * 1024));

    let response = call(pool, request).await;

    assert_eq!(response.status, StatusCode::PAYLOAD_TOO_LARGE);
    assert_eq!(response.body["code"], "INVALID_REQUEST");
}

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn no_refusal_of_the_session_operations_may_be_stored(pool: PgPool) {
    users::create(&pool, &ADA).await;
    let login = login_request_with_text;
    let credentials = json!({ "email": "ada@example.com", "password": "wrong" }).to_string();
    let mut from_another_origin = login(credentials.clone());
    from_another_origin
        .headers_mut()
        .insert(FETCH_SITE, "cross-site".parse().unwrap());
    let mut not_sent_as_json = login(credentials.clone());
    not_sent_as_json.headers_mut().remove(CONTENT_TYPE);
    let without_a_session = Request::get("/api/auth/me").body(Body::empty()).unwrap();
    let login_with_get = Request::get("/api/auth/login").body(Body::empty()).unwrap();
    let me_with_post = Request::post("/api/auth/me").body(Body::empty()).unwrap();

    for (request, status) in [
        (login("{not json".to_owned()), StatusCode::BAD_REQUEST),
        (login(credentials.clone()), StatusCode::UNAUTHORIZED),
        (without_a_session, StatusCode::UNAUTHORIZED),
        (from_another_origin, StatusCode::FORBIDDEN),
        (login_with_get, StatusCode::METHOD_NOT_ALLOWED),
        (me_with_post, StatusCode::METHOD_NOT_ALLOWED),
        (login("a".repeat(17 * 1024)), StatusCode::PAYLOAD_TOO_LARGE),
        (not_sent_as_json, StatusCode::UNSUPPORTED_MEDIA_TYPE),
        (login("{}".to_owned()), StatusCode::UNPROCESSABLE_ENTITY),
        (login("[1]".to_owned()), StatusCode::UNPROCESSABLE_ENTITY),
    ] {
        let response = call(pool.clone(), request).await;

        assert_eq!(response.status, status);
        let cache_control = response.headers.get(CACHE_CONTROL);
        assert!(
            cache_control.is_some_and(|value| value == "no-store"),
            "the {status} has {cache_control:?}"
        );
    }

    pool.close().await;
    let read = read_session(&pool, "__Host-portflow_session=any").await;
    let login = call(pool, login(credentials)).await;
    for response in [read, login] {
        assert_eq!(response.status, StatusCode::INTERNAL_SERVER_ERROR);
        assert_eq!(response.headers[CACHE_CONTROL], "no-store");
    }
}

// --- Story 2: the user email is recognised whatever its case and surrounding spaces

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn the_email_is_matched_whatever_its_case_and_the_spaces_around_it(pool: PgPool) {
    users::create(&pool, &ADA).await;

    for email in ["Ada@Example.COM", "  ada@example.com  "] {
        let response = log_in(&pool, email, "correct-horse").await;

        assert_eq!(response.status, StatusCode::NO_CONTENT, "{email:?}");
        let session = read_session(&pool, &session_cookie(&response)).await;
        assert_eq!(session.body["first_name"], "Ada");
    }
}

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn spaces_inside_the_email_open_no_session(pool: PgPool) {
    users::create(&pool, &ADA).await;

    let response = log_in(&pool, "ada @example.com", "correct-horse").await;

    assert_eq!(response.status, StatusCode::UNPROCESSABLE_ENTITY);
    assert!(!response.headers.contains_key(SET_COOKIE));
}

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn the_password_is_taken_exactly_as_typed(pool: PgPool) {
    users::create(&pool, &ADA).await;

    for password in ["Correct-Horse", " correct-horse"] {
        let response = log_in(&pool, "ada@example.com", password).await;

        assert_failed_login(&response);
    }
}

// --- Story 3: a malformed request sent straight to the API

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn a_malformed_login_gets_the_validation_code_for_each_field(pool: PgPool) {
    users::create(&pool, &ADA).await;
    let email = |code: &str| json!({ "pointer": "/email", "code": code });
    let password = |code: &str| json!({ "pointer": "/password", "code": code });

    for (body, errors) in [
        (
            json!({ "password": "correct-horse" }),
            json!([email("REQUIRED")]),
        ),
        (
            json!({ "email": null, "password": "correct-horse" }),
            json!([email("REQUIRED")]),
        ),
        (
            json!({ "email": "  ", "password": "correct-horse" }),
            json!([email("REQUIRED")]),
        ),
        (
            json!({ "email": "ada.example.com", "password": "correct-horse" }),
            json!([email("INVALID_FORMAT")]),
        ),
        (
            json!({ "email": "ada@example.com" }),
            json!([password("REQUIRED")]),
        ),
        (
            json!({ "email": "ada@example.com", "password": "" }),
            json!([password("REQUIRED")]),
        ),
        (json!({}), json!([email("REQUIRED"), password("REQUIRED")])),
    ] {
        let response = call(pool.clone(), login_request(&body)).await;

        assert_eq!(response.status, StatusCode::UNPROCESSABLE_ENTITY);
        assert_eq!(response.body["code"], "VALIDATION_FAILED");
        assert_eq!(response.body["errors"], errors, "{body}");
        assert!(!response.headers.contains_key(SET_COOKIE));
    }
}

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn the_error_of_a_body_that_cannot_be_read_does_not_repeat_it(pool: PgPool) {
    for (body, secret) in [
        (
            json!({ "email": "ada@example.com", "password": 20261125 }),
            "20261125",
        ),
        (json!("correct-horse"), "correct-horse"),
    ] {
        let response = call(pool.clone(), login_request(&body)).await;

        assert_eq!(response.status, StatusCode::UNPROCESSABLE_ENTITY);
        assert_eq!(response.body["code"], "INVALID_REQUEST");
        assert!(!response.body.to_string().contains(secret));
    }
}

// --- Stories 4 and 5: one outcome for every failed login

/// The same status, body and headers, but for the identifier that each response has.
fn assert_same_outcome(response: &ApiResponse, expected: &ApiResponse) {
    let headers_of = |response: &ApiResponse| -> HeaderMap {
        let mut headers = response.headers.clone();
        headers.remove("x-request-id");

        headers
    };

    assert_eq!(response.status, expected.status);
    assert_eq!(response.body, expected.body);
    assert_eq!(headers_of(response), headers_of(expected));
}

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn every_failed_login_looks_the_same(pool: PgPool) {
    users::create(&pool, &ADA).await;
    for (email, access_status) in [
        ("pending@example.com", "pending"),
        ("deactivated@example.com", "deactivated"),
        ("cancelled@example.com", "cancelled"),
    ] {
        let user = TestUser {
            email,
            access_status,
            ..ADA
        };
        users::create(&pool, &user).await;
    }

    let wrong_password = log_in(&pool, "ada@example.com", "wrong").await;

    assert_failed_login(&wrong_password);
    for email in [
        "nobody@example.com",
        "pending@example.com",
        "deactivated@example.com",
        "cancelled@example.com",
    ] {
        let response = log_in(&pool, email, "correct-horse").await;

        assert_same_outcome(&response, &wrong_password);
    }
}

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn a_failed_login_keeps_the_existing_session_of_the_browser(pool: PgPool) {
    users::create(&pool, &ADA).await;
    let cookie = session_cookie(&log_in(&pool, "ada@example.com", "correct-horse").await);
    let mut request = login_request(&json!({ "email": "ada@example.com", "password": "wrong" }));
    request
        .headers_mut()
        .insert(COOKIE, cookie.parse().unwrap());

    let failed = call(pool.clone(), request).await;

    assert_failed_login(&failed);
    assert_eq!(read_session(&pool, &cookie).await.status, StatusCode::OK);
}

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn a_login_that_cannot_reach_the_database_is_an_internal_error(pool: PgPool) {
    pool.close().await;

    let response = log_in(&pool, "ada@example.com", "correct-horse").await;

    assert_eq!(response.status, StatusCode::INTERNAL_SERVER_ERROR);
    assert_eq!(response.body["code"], "INTERNAL_ERROR");
}

// --- Story 10: the temporary session ends

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn a_session_without_activity_for_8_hours_is_refused(pool: PgPool) {
    users::create(&pool, &ADA).await;
    let cookie = session_cookie(&log_in(&pool, "ada@example.com", "correct-horse").await);

    let_pass(&pool, "8 hours", "8 hours").await;

    assert_unauthenticated(&read_session(&pool, &cookie).await);
}

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn a_request_keeps_the_session_open(pool: PgPool) {
    users::create(&pool, &ADA).await;
    let cookie = session_cookie(&log_in(&pool, "ada@example.com", "correct-horse").await);

    for _ in 0..2 {
        let_pass(&pool, "5 hours", "5 hours").await;

        assert_eq!(read_session(&pool, &cookie).await.status, StatusCode::OK);
    }
}

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn a_session_opened_12_hours_ago_is_refused_even_when_it_was_just_used(pool: PgPool) {
    users::create(&pool, &ADA).await;
    let cookie = session_cookie(&log_in(&pool, "ada@example.com", "correct-horse").await);

    let_pass(&pool, "12 hours", "0 hours").await;

    assert_unauthenticated(&read_session(&pool, &cookie).await);
}

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn logging_in_again_after_the_expiry_starts_a_new_session_of_12_hours(pool: PgPool) {
    users::create(&pool, &ADA).await;
    let expired = session_cookie(&log_in(&pool, "ada@example.com", "correct-horse").await);
    let_pass(&pool, "12 hours", "12 hours").await;
    assert_unauthenticated(&read_session(&pool, &expired).await);

    let new = log_in_again(&pool, &expired).await;

    let_pass(&pool, "11 hours", "0 hours").await;
    assert_eq!(read_session(&pool, &new).await.status, StatusCode::OK);
    let_pass(&pool, "1 hour", "0 hours").await;
    assert_unauthenticated(&read_session(&pool, &new).await);
    assert_unauthenticated(&read_session(&pool, &expired).await);
}

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn every_invalid_session_looks_the_same(pool: PgPool) {
    users::create(&pool, &ADA).await;
    let replaced = session_cookie(&log_in(&pool, "ada@example.com", "correct-horse").await);
    let too_old = log_in_again(&pool, &replaced).await;
    let_pass(&pool, "12 hours", "0 hours").await;
    let idle = session_cookie(&log_in(&pool, "ada@example.com", "correct-horse").await);
    let_pass(&pool, "8 hours", "8 hours").await;
    let unknown = format!("__Host-portflow_session={}", "0".repeat(64));
    let without_a_cookie = Request::get("/api/auth/me").body(Body::empty()).unwrap();
    let mut not_a_text = Request::get("/api/auth/me").body(Body::empty()).unwrap();
    let bytes = HeaderValue::from_bytes(b"__Host-portflow_session=\xff").unwrap();
    not_a_text.headers_mut().insert(COOKIE, bytes);

    let missing = call(pool.clone(), without_a_cookie).await;

    assert_unauthenticated(&missing);
    assert_same_outcome(&call(pool.clone(), not_a_text).await, &missing);
    for cookie in [
        "__Host-portflow_session",
        "__Host-portflow_session=",
        "__Host-portflow_session=not an identifier",
        &unknown,
        &too_old,
        &idle,
        &replaced,
    ] {
        let response = read_session(&pool, cookie).await;

        assert_same_outcome(&response, &missing);
    }
}

// --- Story 11: independent browsers, and replacement on the same browser

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn the_sessions_of_two_browsers_are_independent(pool: PgPool) {
    users::create(&pool, &ADA).await;

    let browser_a = session_cookie(&log_in(&pool, "ada@example.com", "correct-horse").await);
    let browser_b = session_cookie(&log_in(&pool, "ada@example.com", "correct-horse").await);

    for cookie in [browser_a, browser_b] {
        assert_eq!(read_session(&pool, &cookie).await.status, StatusCode::OK);
    }
}

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn a_new_login_on_the_same_browser_replaces_the_previous_session(pool: PgPool) {
    users::create(&pool, &ADA).await;
    let replaced = session_cookie(&log_in(&pool, "ada@example.com", "correct-horse").await);
    let other_browser = session_cookie(&log_in(&pool, "ada@example.com", "correct-horse").await);

    let new = log_in_again(&pool, &replaced).await;

    assert_unauthenticated(&read_session(&pool, &replaced).await);
    for cookie in [new, other_browser] {
        assert_eq!(read_session(&pool, &cookie).await.status, StatusCode::OK);
    }
}
