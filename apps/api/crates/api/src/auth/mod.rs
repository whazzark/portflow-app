//! `/api/auth`: the authenticated session of the browser. `POST /api/auth/login` logs in and
//! opens it, `GET /api/auth/me` says who is logged in.

mod authenticated_user;
mod dto;
mod error_mapping;
pub mod get_session;
pub mod log_in;
mod routes;
mod security_log;
mod session_cookie;

pub use authenticated_user::AuthenticatedUser;
pub use dto::{LoginRequest, RoleDto, SessionResponse};
pub use routes::{AUTH_PATH, routes};
