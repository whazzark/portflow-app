-- What a user proves who they are with. A user who has not chosen a password yet has no row.
CREATE TABLE credentials (
    user_id bigint PRIMARY KEY REFERENCES users (id),
    password_hash text NOT NULL CHECK (password_hash LIKE '$argon2id$%')
);

-- The authenticated sessions. The value of the cookie is not stored, only its SHA-256:
-- reading this table gives no session to anyone.
CREATE TABLE sessions (
    identifier_hash bytea PRIMARY KEY CHECK (octet_length(identifier_hash) = 32),
    user_id bigint NOT NULL REFERENCES users (id)
);
