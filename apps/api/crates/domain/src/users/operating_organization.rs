/// An organization that operates bulk unloading on exactly one site.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct OperatingOrganization {
    pub name: String,
    pub site: Site,
}

/// The physical footprint, in or across a port, where an operating organization works.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Site {
    pub name: String,
}
