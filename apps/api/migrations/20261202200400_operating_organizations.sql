-- The operating organizations. Each one operates exactly one site: the second table
-- refuses another site for the same operating organization.
CREATE TABLE operating_organizations (
    id uuid PRIMARY KEY DEFAULT uuidv7(),
    name text NOT NULL
);

CREATE TABLE sites (
    id uuid PRIMARY KEY DEFAULT uuidv7(),
    operating_organization_id uuid NOT NULL UNIQUE REFERENCES operating_organizations (id),
    name text NOT NULL
);
