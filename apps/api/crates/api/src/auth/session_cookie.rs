//! The cookie that holds the session identifier in the browser (ADR 0006).

use axum::http::{HeaderMap, header};
use domain::auth::SessionIdentifier;

/// With the prefix `__Host-`, a browser accepts the cookie only when it is `Secure`, with
/// `Path=/` and no `Domain`: another site of the same domain cannot set it.
const NAME: &str = "__Host-portflow_session";

/// The value of `Set-Cookie`. Without an expiry date, the browser drops the cookie when it
/// closes. `Lax` lets a link from elsewhere, like an email, open a page with the session.
pub fn set(identifier: &SessionIdentifier) -> String {
    let value = identifier.expose();

    format!("{NAME}={value}; Path=/; HttpOnly; Secure; SameSite=Lax")
}

/// The session identifier the browser presents, which may be any text.
pub fn read(headers: &HeaderMap) -> Option<SessionIdentifier> {
    headers
        .get_all(header::COOKIE)
        .iter()
        .filter_map(|cookies| cookies.to_str().ok())
        .flat_map(|cookies| cookies.split(';'))
        .filter_map(|cookie| cookie.trim().split_once('='))
        .find(|(name, _value)| *name == NAME)
        .map(|(_name, value)| SessionIdentifier::new(value.to_owned()))
}
