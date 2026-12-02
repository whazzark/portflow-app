//! What every binary of the API does when it starts and when it ends: it reads its
//! variables from the environment or from the `.env` file of the repository, it starts the
//! logs, and its exit code says whether it succeeded.

use std::env;
use std::fmt::Display;
use std::process::ExitCode;

use crate::http::logging::{self, LogFormat, UnknownLogFormat};

#[derive(Debug, PartialEq, Eq, thiserror::Error)]
#[error("{0} is not set, or is empty: copy .env.example to .env")]
pub struct MissingVariable(&'static str);

/// Reads `.env` and starts the logs. Call it once, before anything else.
pub fn start() -> Result<(), UnknownLogFormat> {
    // A missing .env is not an error: the variables may come from the environment.
    let _ = dotenvy::dotenv();

    let format =
        LogFormat::from_variable(env::var("LOG_FORMAT").ok().as_deref()).inspect_err(|error| {
            // The one message that cannot be logged: the logs are not started yet.
            #[allow(clippy::print_stderr)]
            {
                eprintln!("error: {error}");
            }
        })?;
    logging::init(format);

    Ok(())
}

/// The value of a variable, exactly as written. An empty one counts as missing: it is what
/// a line of `.env` that nobody filled in gives.
pub fn variable(name: &'static str) -> Result<String, MissingVariable> {
    env::var(name)
        .ok()
        .filter(|value| !value.is_empty())
        .ok_or(MissingVariable(name))
}

/// Logs why a command failed, and gives its exit code.
pub fn exit_code(result: Result<(), impl Display>) -> ExitCode {
    match result {
        Ok(()) => ExitCode::SUCCESS,
        Err(error) => {
            tracing::error!(%error, "command failed");
            ExitCode::FAILURE
        }
    }
}
