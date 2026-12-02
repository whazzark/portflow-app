use std::future::Future;

use crate::auth::{AuthPortError, Credentials};
use crate::users::UserEmail;

/// Where the credentials are kept. A port: `infrastructure` implements it with PostgreSQL.
pub trait CredentialsRepository {
    fn find_by_user_email(
        &self,
        email: &UserEmail,
    ) -> impl Future<Output = Result<Option<Credentials>, AuthPortError>> + Send;
}
