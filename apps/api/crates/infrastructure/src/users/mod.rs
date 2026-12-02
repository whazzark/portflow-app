//! The users, in PostgreSQL.

pub(crate) mod columns;
mod user_repository;

pub use user_repository::PgUserRepository;
