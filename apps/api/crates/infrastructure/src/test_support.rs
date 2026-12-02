//! What the tests of several adapters share.
#![allow(clippy::unwrap_used)]

use domain::shared::UserId;
use sqlx::types::Uuid;

use crate::database::PgPool;

/// Creates a user with these values of the columns, or returns why PostgreSQL refuses them.
pub async fn try_insert_user(
    pool: &PgPool,
    email: &str,
    role: &str,
    access_status: &str,
) -> Result<UserId, sqlx::Error> {
    let id: Uuid = sqlx::query_scalar(
        "INSERT INTO users (email, first_name, last_name, role, access_status)
         VALUES ($1, 'Ada', 'Lovelace', $2, $3) RETURNING id",
    )
    .bind(email)
    .bind(role)
    .bind(access_status)
    .fetch_one(pool)
    .await?;

    Ok(UserId::new(id))
}

/// Creates an observer, for a test that is not about the user.
pub async fn insert_user(pool: &PgPool, email: &str, access_status: &str) -> UserId {
    try_insert_user(pool, email, "observer", access_status)
        .await
        .unwrap()
}
