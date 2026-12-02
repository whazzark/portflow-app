//! `GET /api/health`: whether the service and its database are up.
//!
//! A health check has no rule of the business, so it calls `infrastructure`
//! directly, without a use case or a port.

mod dto;
pub mod get_health;
mod routes;

pub use dto::{ComponentStatusDto, HealthResponse};
pub use routes::routes;
