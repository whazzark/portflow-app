/// The access state of a user. Only an active user may log in.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum UserAccessStatus {
    /// Invited, not activated yet.
    Pending,
    Active,
    Deactivated,
    /// The invitation was withdrawn before the user activated their access.
    Cancelled,
}
