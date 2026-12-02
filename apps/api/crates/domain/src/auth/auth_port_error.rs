/// A port of this context failed for a technical reason. It carries the message of the
/// cause for the logs, not the cause itself, and never a secret.
#[derive(Debug, Clone, PartialEq, Eq, thiserror::Error)]
pub enum AuthPortError {
    #[error("cannot read or write the credentials and the sessions: {0}")]
    Storage(String),
    #[error("cannot hash or verify a password: {0}")]
    PasswordHashing(String),
    #[error("cannot generate a session identifier: {0}")]
    IdentifierGeneration(String),
}
