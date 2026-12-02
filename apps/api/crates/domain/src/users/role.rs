/// The responsibility level of a user.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Role {
    OrganizationAdmin,
    OperationsAdmin,
    OperationsLead,
    Observer,
}
