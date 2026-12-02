//! What the API logs for a request, and the identifier it gives to each one.

use std::io;
use std::sync::{Arc, Mutex, OnceLock};

use axum::body::Body;
use axum::http::{Request, StatusCode, header};
use infrastructure::database::PgPool;
use serde_json::{Value, json};

use crate::session::{log_in, login_request, session_cookie};
use crate::support::{ApiResponse, CLIENT_ADDRESS, call};
use crate::users::{self, ADA, TestUser};

const REQUEST_ID: &str = "x-request-id";

/// Where the logs of the tests are written, instead of the standard output.
#[derive(Clone, Default)]
struct Captured(Arc<Mutex<Vec<u8>>>);

impl io::Write for Captured {
    fn write(&mut self, bytes: &[u8]) -> io::Result<usize> {
        self.0.lock().unwrap().extend_from_slice(bytes);
        Ok(bytes.len())
    }

    fn flush(&mut self) -> io::Result<()> {
        Ok(())
    }
}

impl Captured {
    /// Everything that was logged, by every test, as written.
    fn text(&self) -> String {
        String::from_utf8(self.0.lock().unwrap().clone()).unwrap()
    }

    /// The events logged while this request was handled that have this message: one
    /// JSON object per event.
    fn events_of(&self, request_id: &str, message: &str) -> Vec<Value> {
        let mut events = self.all_events_of(request_id);
        events.retain(|event| event["message"] == message);

        events
    }

    /// What the security logs hold about this request.
    fn security_events_of(&self, request_id: &str) -> Vec<Value> {
        let mut events = self.all_events_of(request_id);
        events.retain(|event| event["target"] == "security");

        events
    }

    fn all_events_of(&self, request_id: &str) -> Vec<Value> {
        self.text()
            .lines()
            .map(|line| serde_json::from_str::<Value>(line).unwrap())
            .filter(|event| event["span"]["request_id"] == request_id)
            .collect()
    }
}

/// The logs of this test binary, in the JSON format of the API. The tests run in
/// parallel and `tracing` has one destination for the whole process, so they share
/// it: each test reads only the events of its own request, found by its identifier.
fn captured_logs() -> &'static Captured {
    static LOGS: OnceLock<Captured> = OnceLock::new();
    LOGS.get_or_init(|| {
        let captured = Captured::default();
        let writer = captured.clone();
        let subscriber = tracing_subscriber::fmt()
            .json()
            .flatten_event(true)
            .with_span_list(false)
            .with_writer(move || writer.clone())
            .finish();
        tracing::subscriber::set_global_default(subscriber).unwrap();
        captured
    })
}

fn request_id(response: &ApiResponse) -> String {
    response.headers[REQUEST_ID].to_str().unwrap().to_owned()
}

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn every_response_carries_a_request_identifier(pool: PgPool) {
    let health = Request::get("/api/health").body(Body::empty()).unwrap();
    let unknown = Request::get("/api/nope").body(Body::empty()).unwrap();

    let first = call(pool.clone(), health).await;
    let second = call(pool, unknown).await;

    assert!(!request_id(&first).is_empty());
    assert!(!request_id(&second).is_empty());
    assert_ne!(request_id(&first), request_id(&second));
}

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn the_request_identifier_of_the_client_is_replaced(pool: PgPool) {
    let request = Request::get("/api/health")
        .header(REQUEST_ID, "chosen-by-the-client")
        .body(Body::empty())
        .unwrap();

    let response = call(pool, request).await;

    assert_ne!(request_id(&response), "chosen-by-the-client");
}

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn a_request_is_logged_once_with_its_method_path_status_duration_and_identifier(
    pool: PgPool,
) {
    let logs = captured_logs();
    let request = Request::get("/api/health").body(Body::empty()).unwrap();

    let response = call(pool, request).await;

    let events = logs.events_of(&request_id(&response), "request completed");
    assert_eq!(events.len(), 1, "logged: {}", logs.text());
    let event = &events[0];
    assert_eq!(event["level"], "INFO");
    assert_eq!(event["status"], 200);
    assert!(event["duration_ms"].is_u64());
    assert_eq!(event["span"]["method"], "GET");
    assert_eq!(event["span"]["path"], "/api/health");
}

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn no_credential_cookie_query_or_body_is_logged(pool: PgPool) {
    let logs = captured_logs();
    let request = Request::get("/api/health?token=secret-in-the-query")
        .header(header::COOKIE, "session=secret-in-the-cookie")
        .header(header::AUTHORIZATION, "Bearer secret-in-the-credential")
        .header(REQUEST_ID, "secret-in-the-identifier")
        .body(Body::from("secret-in-the-body"))
        .unwrap();

    let response = call(pool, request).await;

    assert_eq!(response.status, StatusCode::OK);
    let events = logs.events_of(&request_id(&response), "request completed");
    assert_eq!(events.len(), 1, "logged: {}", logs.text());
    assert_eq!(events[0]["span"]["path"], "/api/health");
    // Only this test sends these values: none may be anywhere in the logs.
    assert!(!logs.text().contains("secret"), "logged: {}", logs.text());
}

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn a_database_error_is_logged_once_with_the_identifier_of_its_request(pool: PgPool) {
    let logs = captured_logs();
    pool.close().await;
    let request = Request::get("/api/health").body(Body::empty()).unwrap();

    let response = call(pool, request).await;

    assert_eq!(response.status, StatusCode::SERVICE_UNAVAILABLE);
    let errors = logs.events_of(&request_id(&response), "database ping failed");
    assert_eq!(errors.len(), 1, "logged: {}", logs.text());
    assert_eq!(errors[0]["level"], "ERROR");
    assert!(errors[0]["error"].is_string());
}

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn a_server_error_is_logged_at_the_error_level(pool: PgPool) {
    let logs = captured_logs();
    pool.close().await;
    let request = Request::get("/api/health").body(Body::empty()).unwrap();

    let response = call(pool, request).await;

    let events = logs.events_of(&request_id(&response), "request completed");
    assert_eq!(events.len(), 1, "logged: {}", logs.text());
    assert_eq!(events[0]["level"], "ERROR");
    assert_eq!(events[0]["status"], 503);
}

// --- The security logs: the one exception to the rule that a refusal is not logged

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn a_successful_login_is_recorded_in_the_security_logs(pool: PgPool) {
    let logs = captured_logs();
    let ada = users::create(&pool, &ADA).await;

    let response = log_in(&pool, "ada@example.com", "correct-horse").await;

    let events = logs.security_events_of(&request_id(&response));
    assert_eq!(events.len(), 1, "logged: {}", logs.text());
    let event = &events[0];
    assert_eq!(event["level"], "INFO");
    assert_eq!(event["message"], "login succeeded");
    assert_eq!(event["outcome"], "success");
    assert_eq!(event["client_address"], CLIENT_ADDRESS);
    assert_eq!(event["user_id"], ada);
    assert!(event["timestamp"].is_string());
}

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn a_failed_login_is_recorded_in_the_security_logs_with_its_internal_reason(pool: PgPool) {
    let logs = captured_logs();
    let ada = users::create(&pool, &ADA).await;
    let deactivated = TestUser {
        email: "bob@example.com",
        access_status: "deactivated",
        ..ADA
    };
    let bob = users::create(&pool, &deactivated).await;

    for (email, password, reason, user_id) in [
        ("ada@example.com", "wrong", "wrong_password", Some(ada)),
        (
            "bob@example.com",
            "correct-horse",
            "user_access_status_not_active",
            Some(bob),
        ),
        ("nobody@example.com", "any", "unknown_email", None),
    ] {
        let response = log_in(&pool, email, password).await;

        let events = logs.security_events_of(&request_id(&response));
        assert_eq!(events.len(), 1, "logged: {}", logs.text());
        let event = &events[0];
        assert_eq!(event["level"], "INFO");
        assert_eq!(event["message"], "login failed");
        assert_eq!(event["outcome"], "failure");
        assert_eq!(event["reason"], reason);
        assert_eq!(event["client_address"], CLIENT_ADDRESS);
        // The text of the UUID, and no field at all for an unknown user.
        assert_eq!(event.get("user_id").cloned(), user_id.map(Value::String));
        assert!(event["timestamp"].is_string());
        assert!(!response.body.to_string().contains(reason));
    }
}

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn a_login_that_was_not_checked_is_not_in_the_security_logs(pool: PgPool) {
    let logs = captured_logs();
    users::create(&pool, &ADA).await;

    for (email, password) in [
        ("ada.example.com", "correct-horse"),
        ("ada@example.com", ""),
        ("ada@example.com", "a".repeat(1025).as_str()),
        (
            format!("{}@example.com", "a".repeat(243)).as_str(),
            "correct-horse",
        ),
    ] {
        let response = log_in(&pool, email, password).await;

        let request_id = request_id(&response);
        assert_eq!(logs.security_events_of(&request_id), Vec::<Value>::new());
        assert_eq!(logs.events_of(&request_id, "request completed").len(), 1);
    }
}

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn no_login_writes_a_credential_or_a_submitted_email_in_the_logs(pool: PgPool) {
    let logs = captured_logs();
    // Values that only this test sends.
    let user = TestUser {
        email: "confidential@example.com",
        password: "confidential-password",
        ..ADA
    };
    users::create(&pool, &user).await;

    let login = log_in(&pool, user.email, user.password).await;
    let cookie = session_cookie(&login);
    log_in(&pool, user.email, "confidential-wrong-password").await;
    log_in(&pool, "confidential-unknown@example.com", "any").await;
    let unreadable = json!({ "email": "ada@example.com", "password": ["confidential"] });
    call(pool.clone(), login_request(&unreadable)).await;
    let read = Request::get("/api/auth/me")
        .header(header::COOKIE, &cookie)
        .body(Body::empty())
        .unwrap();
    let session = call(pool, read).await;

    assert_eq!(session.status, StatusCode::OK);
    let logged = logs.text();
    let (_name, session_identifier) = cookie.split_once('=').unwrap();
    assert!(logged.contains(&request_id(&session)));
    for secret in ["confidential", session_identifier, "$argon2id$"] {
        assert!(!logged.contains(secret), "{secret} is in the logs");
    }
}
