//! Adapters: PostgreSQL implementations of the ports of the domain and of the queries
//! of the application.

pub mod auth;
pub mod database;
pub mod users;

#[cfg(test)]
mod test_support;
