-- The app fills these in when it starts, from the settings DETAILER_EMAIL and DETAILER_PASSWORD.
ALTER TABLE detailer
    ADD COLUMN email         TEXT UNIQUE,
    ADD COLUMN password_hash TEXT;
