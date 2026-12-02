//! The seed script, run as a developer runs it, then the login of the organization admin it
//! created.

use std::env;
use std::process::Command;

use axum::http::StatusCode;
use infrastructure::database::PgPool;
use serde_json::json;
use sqlx::ConnectOptions;

use crate::session::{log_in, read_session, session_cookie};
use crate::users::{self, ADA, TestUser};

/// The variables of the seed script, for Ada.
const ADA_VARIABLES: [(&str, &str); 4] = [
    ("SEED_ORGANIZATION_ADMIN_EMAIL", "ada@example.com"),
    ("SEED_ORGANIZATION_ADMIN_FIRST_NAME", "Ada"),
    ("SEED_ORGANIZATION_ADMIN_LAST_NAME", "Lovelace"),
    ("SEED_ORGANIZATION_ADMIN_PASSWORD", "correct-horse"),
];

/// What a run of the seed script left: its exit code, and everything it wrote.
struct Run {
    exit_code: Option<i32>,
    output: String,
}

/// Runs the seed script on the database of the test. It gets these variables and no other,
/// and runs outside the repository, where there is no `.env`. Every log is on: what the
/// script must not write would show at any level.
fn seed(pool: &PgPool, variables: &[(&str, &str)]) -> Run {
    let database_url = pool.connect_options().to_url_lossy();

    let output = Command::new(env!("CARGO_BIN_EXE_seed"))
        .env_clear()
        .env("DATABASE_URL", database_url.as_str())
        .env("RUST_LOG", "trace")
        .envs(variables.iter().copied())
        .current_dir(env::temp_dir())
        .output()
        .unwrap();
    let mut written = String::from_utf8(output.stdout).unwrap();
    written.push_str(&String::from_utf8(output.stderr).unwrap());

    Run {
        exit_code: output.status.code(),
        output: written,
    }
}

/// The variables for Ada, with another value for one of them.
fn ada_with(name: &str, value: &'static str) -> Vec<(&'static str, &'static str)> {
    let mut variables = ADA_VARIABLES.to_vec();
    for variable in &mut variables {
        if variable.0 == name {
            variable.1 = value;
        }
    }

    variables
}

fn assert_shows_no_secret(run: &Run) {
    let output = run.output.to_lowercase();

    for secret in [
        "ada",
        "lovelace",
        "bob",
        "example.com",
        "correct-horse",
        "battery-staple",
        "$argon2id$",
    ] {
        assert!(!output.contains(secret), "{secret} is in: {}", run.output);
    }
}

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn the_organization_admin_of_the_seed_can_log_in(pool: PgPool) {
    let run = seed(&pool, &ADA_VARIABLES);

    assert_eq!(run.exit_code, Some(0), "{}", run.output);
    assert!(run.output.contains("first organization admin created"));
    assert_shows_no_secret(&run);
    let login = log_in(&pool, "ada@example.com", "correct-horse").await;
    assert_eq!(login.status, StatusCode::NO_CONTENT);
    let session = read_session(&pool, &session_cookie(&login)).await;
    assert_eq!(
        session.body,
        json!({ "first_name": "Ada", "last_name": "Lovelace", "role": "organization_admin" })
    );
}

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn running_the_seed_again_succeeds_and_keeps_the_password(pool: PgPool) {
    seed(&pool, &ADA_VARIABLES);

    let again = seed(
        &pool,
        &ada_with("SEED_ORGANIZATION_ADMIN_PASSWORD", "battery-staple"),
    );

    assert_eq!(again.exit_code, Some(0), "{}", again.output);
    assert!(again.output.contains("nothing was changed"));
    assert_shows_no_secret(&again);
    let login = log_in(&pool, "ada@example.com", "correct-horse").await;
    assert_eq!(login.status, StatusCode::NO_CONTENT);
    let login = log_in(&pool, "ada@example.com", "battery-staple").await;
    assert_eq!(login.status, StatusCode::UNAUTHORIZED);
}

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn another_identity_than_the_organization_admin_stops_the_seed(pool: PgPool) {
    seed(&pool, &ADA_VARIABLES);

    let other = seed(
        &pool,
        &ada_with("SEED_ORGANIZATION_ADMIN_EMAIL", "bob@example.com"),
    );

    assert_eq!(other.exit_code, Some(1), "{}", other.output);
    let message =
        "an organization admin already exists, with another identity: nothing was changed";
    assert!(other.output.contains(message), "{}", other.output);
    assert_shows_no_secret(&other);
    let login = log_in(&pool, "bob@example.com", "correct-horse").await;
    assert_eq!(login.status, StatusCode::UNAUTHORIZED);
}

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn the_user_email_of_a_user_with_another_role_stops_the_seed(pool: PgPool) {
    let observer = TestUser {
        role: "observer",
        password: "battery-staple",
        ..ADA
    };
    users::create(&pool, &observer).await;

    let run = seed(&pool, &ADA_VARIABLES);

    assert_eq!(run.exit_code, Some(1), "{}", run.output);
    let message = "the user email belongs to a user with another role: nothing was changed";
    assert!(run.output.contains(message), "{}", run.output);
    assert_shows_no_secret(&run);
    let login = log_in(&pool, "ada@example.com", "battery-staple").await;
    let session = read_session(&pool, &session_cookie(&login)).await;
    assert_eq!(session.body["role"], "observer");
}

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn a_variable_that_is_missing_or_empty_stops_the_seed_and_is_named(pool: PgPool) {
    for (name, _value) in ADA_VARIABLES {
        let mut missing = ADA_VARIABLES.to_vec();
        missing.retain(|variable| variable.0 != name);

        for variables in [missing, ada_with(name, "")] {
            let run = seed(&pool, &variables);

            assert_eq!(run.exit_code, Some(1), "{}", run.output);
            assert!(run.output.contains(name), "{}", run.output);
            assert_shows_no_secret(&run);
        }
    }
}

#[sqlx::test(migrator = "infrastructure::database::MIGRATOR")]
async fn a_malformed_user_email_stops_the_seed_without_being_shown(pool: PgPool) {
    let run = seed(
        &pool,
        &ada_with("SEED_ORGANIZATION_ADMIN_EMAIL", "ada.example.com"),
    );

    assert_eq!(run.exit_code, Some(1), "{}", run.output);
    let message = "the user email is not an email address";
    assert!(run.output.contains(message), "{}", run.output);
    assert_shows_no_secret(&run);
}
