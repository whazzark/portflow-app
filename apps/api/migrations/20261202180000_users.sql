-- The users of Portflow. The user email is unique regardless of case, because it is held
-- in lowercase, without the spaces around it: the first check refuses any other spelling.
CREATE TABLE users (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email text NOT NULL UNIQUE CHECK (email = lower(btrim(email))),
    first_name text NOT NULL,
    last_name text NOT NULL,
    role text NOT NULL CHECK (
        role IN ('organization_admin', 'operations_admin', 'operations_lead', 'observer')
    ),
    access_status text NOT NULL CHECK (
        access_status IN ('pending', 'active', 'deactivated', 'cancelled')
    )
);
