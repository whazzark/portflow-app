//! What the tests of several adapters share.
#![allow(clippy::unwrap_used)]

use domain::shared::UserId;

use crate::database::PgPool;

/// Creates an observer with this user email, already normalised, and this user access status.
pub async fn insert_user(pool: &PgPool, email: &str, access_status: &str) -> UserId {
    let id: i64 = sqlx::query_scalar(
        "INSERT INTO users (email, first_name, last_name, role, access_status)
         VALUES ($1, 'Ada', 'Lovelace', 'observer', $2) RETURNING id",
    )
    .bind(email)
    .bind(access_status)
    .fetch_one(pool)
    .await
    .unwrap();

    UserId::new(id)
}
