-- Something to book until the detailer’s pages can manage services and hours (Milestone 4).
INSERT INTO detailer (name) VALUES ('Demo Detailer');

INSERT INTO service (name, price_cents, duration_minutes) VALUES
    ('Exterior wash', 8000, 60),
    ('Interior detail', 15000, 120),
    ('Full detail', 24000, 210);

INSERT INTO working_hours (detailer_id, day_of_week, opens_at, closes_at)
SELECT detailer.id, day, TIME '09:00', TIME '17:00'
FROM detailer
CROSS JOIN unnest(ARRAY ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY']) AS day;
