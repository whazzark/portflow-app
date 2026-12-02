//! The users of the tests, written to the database: no operation of the API creates one yet.

use domain::auth::{Password, PasswordHasher as _};
use infrastructure::auth::Argon2Passwords;
use infrastructure::database::PgPool;

/// The values of the user that a test creates.
pub struct TestUser {
    pub email: &'static str,
    pub first_name: &'static str,
    pub last_name: &'static str,
    pub role: &'static str,
    pub access_status: &'static str,
    pub password: &'static str,
}

/// Ada, the active user of the acceptance scenarios. A test changes the fields it is about.
pub const ADA: TestUser = TestUser {
    email: "ada@example.com",
    first_name: "Ada",
    last_name: "Lovelace",
    role: "operations_lead",
    access_status: "active",
    password: "correct-horse",
};

pub const BOB: TestUser = TestUser {
    email: "bob@example.com",
    first_name: "Bob",
    last_name: "Martin",
    role: "observer",
    access_status: "active",
    password: "battery-staple",
};

/// Creates a user with their credentials and returns their user identifier, as PostgreSQL
/// writes it.
pub async fn create(pool: &PgPool, user: &TestUser) -> String {
    let id: String = sqlx::query_scalar(
        "INSERT INTO users (email, first_name, last_name, role, access_status)
         VALUES ($1, $2, $3, $4, $5) RETURNING id::text",
    )
    .bind(user.email)
    .bind(user.first_name)
    .bind(user.last_name)
    .bind(user.role)
    .bind(user.access_status)
    .fetch_one(pool)
    .await
    .unwrap();

    let password = Password::new(user.password.to_owned()).unwrap();
    let hash = Argon2Passwords.hash(&password).await.unwrap();
    sqlx::query(
        "INSERT INTO credentials (user_id, password_hash)
         SELECT id, $2 FROM users WHERE email = $1",
    )
    .bind(user.email)
    .bind(hash.expose())
    .execute(pool)
    .await
    .unwrap();

    id
}
