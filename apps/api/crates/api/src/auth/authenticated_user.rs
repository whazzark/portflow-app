use axum::extract::FromRequestParts;
use axum::http::request::Parts;
use domain::auth::CurrentUser;

use crate::auth::{error_mapping, session_cookie};
use crate::http::problem::Problem;
use crate::state::AppState;

/// The user who sends the request, from the cookie of their session. A handler that takes
/// it needs a session: without a valid one, it is not called and the response is the
/// unauthenticated problem, the same for every reason.
#[derive(Debug)]
pub struct AuthenticatedUser(pub CurrentUser);

impl FromRequestParts<AppState> for AuthenticatedUser {
    type Rejection = Problem;

    async fn from_request_parts(
        parts: &mut Parts,
        state: &AppState,
    ) -> Result<Self, Self::Rejection> {
        let identifier =
            session_cookie::read(&parts.headers).ok_or_else(error_mapping::unauthenticated)?;

        state
            .identify_current_user
            .execute(&identifier)
            .await
            .map_err(error_mapping::unexpected)?
            .map(Self)
            .ok_or_else(error_mapping::unauthenticated)
    }
}
