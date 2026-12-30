-- Lets the overlap rule below combine “same detailer” with “overlapping time”.
CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE detailer (
    id   BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name TEXT NOT NULL
);

CREATE TABLE service (
    id               BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name             TEXT   NOT NULL UNIQUE,
    price_cents      BIGINT NOT NULL CHECK (price_cents > 0),
    duration_minutes INT    NOT NULL CHECK (duration_minutes > 0)
);

CREATE TABLE working_hours (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    detailer_id BIGINT NOT NULL REFERENCES detailer,
    day_of_week TEXT   NOT NULL CHECK (day_of_week IN
        ('MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY')),
    opens_at    TIME   NOT NULL,
    closes_at   TIME   NOT NULL,
    CHECK (closes_at > opens_at),
    UNIQUE (detailer_id, day_of_week)
);

CREATE TABLE day_off (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    detailer_id BIGINT NOT NULL REFERENCES detailer,
    date        DATE   NOT NULL,
    UNIQUE (detailer_id, date)
);

CREATE TABLE booking (
    id               BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    detailer_id      BIGINT      NOT NULL REFERENCES detailer,
    service_id       BIGINT      NOT NULL REFERENCES service,
    -- The price when the customer booked. Changing the service later must not change past revenue.
    price_cents      BIGINT      NOT NULL CHECK (price_cents > 0),
    starts_at        TIMESTAMPTZ NOT NULL,
    ends_at          TIMESTAMPTZ NOT NULL,
    -- The end of the job plus travel time.
    blocked_until    TIMESTAMPTZ NOT NULL,
    status           TEXT        NOT NULL CHECK (status IN ('CONFIRMED', 'COMPLETED', 'CANCELLED')),
    customer_name    TEXT        NOT NULL,
    customer_email   TEXT        NOT NULL,
    customer_phone   TEXT        NOT NULL,
    customer_address TEXT        NOT NULL,
    cancel_token     TEXT        NOT NULL UNIQUE,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (ends_at > starts_at),
    CHECK (blocked_until >= ends_at),
    CONSTRAINT booking_no_overlap EXCLUDE USING gist (
        detailer_id WITH =,
        tstzrange(starts_at, blocked_until) WITH &&
    ) WHERE (status <> 'CANCELLED')
);
