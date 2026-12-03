-- When a session was opened and when it was last used: the API ends it from these dates. The
-- earlier sessions have neither, and any value given here would prolong them: they are deleted.
DELETE FROM sessions;

ALTER TABLE sessions
    ADD COLUMN logged_in_at timestamptz NOT NULL,
    ADD COLUMN last_activity_at timestamptz NOT NULL;
