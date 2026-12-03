//! The HTTP base that every context uses and that belongs to none: the problems, the
//! responses no handler writes, the extractors, the protection against CSRF, the responses
//! that no cache keeps, the logs, the OpenAPI document and its page.

pub mod csrf;
pub mod docs;
pub mod extract;
pub(crate) mod fallbacks;
pub mod logging;
pub(crate) mod no_store;
pub mod openapi;
pub mod problem;
