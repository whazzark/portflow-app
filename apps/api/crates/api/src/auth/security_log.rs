//! The security logs: each login whose credentials were checked, with the address of the
//! client and, when it failed, its internal reason, which no response gives.
//!
//! The events have the target `security`, so that whoever hosts the API can keep them
//! apart. They name a known user by their user identifier, and never hold what was
//! submitted: people type their password in the email field.

use std::net::IpAddr;

use application::auth::FailedLogin;
use domain::shared::UserId;
use tracing::field;

const TARGET: &str = "security";

pub fn login_succeeded(client_address: IpAddr, user_id: UserId) {
    tracing::info!(
        target: TARGET,
        %client_address,
        user_id = %user_id.value(),
        outcome = "success",
        "login succeeded"
    );
}

pub fn login_failed(client_address: IpAddr, failure: FailedLogin) {
    let (reason, user_id) = match failure {
        FailedLogin::UnknownEmail => ("unknown_email", None),
        FailedLogin::WrongPassword(user_id) => ("wrong_password", Some(user_id)),
        FailedLogin::UserNotActive(user_id) => ("user_access_status_not_active", Some(user_id)),
    };

    // Without a user, the event has no field `user_id`.
    tracing::info!(
        target: TARGET,
        %client_address,
        user_id = user_id.map(UserId::value).map(field::display),
        outcome = "failure",
        reason,
        "login failed"
    );
}
