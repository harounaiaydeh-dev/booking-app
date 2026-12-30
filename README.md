# Detail Booking

A web app where customers book a mobile car detailer and the detailer runs the day from one schedule.

> **Status:** planned. The [roadmap](#roadmap) shows what is finished.

## The problem

I founded and ran a mobile detailing business that served about 100 clients. A mobile detailer has a problem a shop does not: the detailer drives to the customer. A booking takes up the time of the job plus the time needed to reach the next one.

This app shows customers only the times that really work. It also stops two people from booking the same one.

## What it does

### UC1: Book a job
- **Main flow:** The customer picks a service, a date and an open time, then enters their name, contact details and address. The app confirms the booking.
- **Error cases:** The time was just taken by someone else; the time is in the past or outside working hours; a required field is missing.

### UC2: Cancel a booking
- **Main flow:** The customer opens the private link from their confirmation and cancels. The time becomes available again.
- **Error cases:** The link is not valid; the booking is already cancelled; the job has already started.

### UC3: See the day (detailer)
- **Main flow:** The detailer logs in and sees the day’s jobs in order, with the service, address and customer details. A finished job can be marked as completed.
- **Error cases:** Wrong login; a cancelled job cannot be completed.

### UC4: Manage services and hours (detailer)
- **Main flow:** The detailer sets each service’s price and length, the weekly working hours and any days off.
- **Error cases:** A price or length that is not positive; a closing time before the opening time.

### UC5: See how the business is doing (detailer)
- **Main flow:** The dashboard shows revenue by month, the most popular services, repeat customers and the cancellation rate.
- **Error cases:** No completed jobs yet, which the page says clearly.

## How it is built

```
Browser (React)  ->  REST API (Spring Boot)  ->  PostgreSQL
                          controller
                          service        (booking rules)
                          repository     (database access)
```

| Purpose | Tool |
|---------|------|
| Backend | Java, Spring Boot |
| Database | PostgreSQL, with Flyway for schema changes |
| Frontend | React, TypeScript |
| Tests | JUnit, Testcontainers |
| Packaging | Docker |
| Automation | GitHub Actions |
| Hosting | AWS |

The booking rules live in the service layer and do not depend on the web or the database. They can be tested on their own.

## API

| Method | Path | Who | What it does |
|--------|------|-----|--------------|
| `GET` | `/api/services` | Anyone | Lists services with price and length |
| `GET` | `/api/availability?serviceId=1&date=2027-05-03` | Anyone | Lists open times |
| `POST` | `/api/bookings` | Anyone | Creates a booking |
| `POST` | `/api/bookings/{token}/cancel` | Customer with the link | Cancels a booking |
| `GET` | `/api/admin/schedule?date=2027-05-03` | Detailer | Lists the day’s jobs |
| `POST` | `/api/admin/bookings/{id}/complete` | Detailer | Marks a job as completed |
| `GET` | `/api/admin/stats` | Detailer | Returns the dashboard figures |

A time that has just been taken returns `409 Conflict`, so the page can ask the customer to choose another.

## Preventing double bookings

Two customers can see the same open time and press “Book” at the same moment. Checking first and saving second is not enough, because both checks can pass before either booking is saved.

The database makes the final decision. PostgreSQL refuses any booking that overlaps another one for the same detailer:

```sql
CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE booking (
    id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    detailer_id   BIGINT      NOT NULL,
    starts_at     TIMESTAMPTZ NOT NULL,
    blocked_until TIMESTAMPTZ NOT NULL,
    status        TEXT        NOT NULL,
    CHECK (blocked_until > starts_at),
    EXCLUDE USING gist (
        detailer_id WITH =,
        tstzrange(starts_at, blocked_until) WITH &&
    ) WHERE (status <> 'CANCELLED')
);
```

`blocked_until` is the end of the job plus travel time. A job may start at the exact moment the previous block ends. Cancelled bookings are ignored, so their time opens up again.

This table shows only the columns the rule needs. The full table also stores the service, the price at the time of booking and the customer.

## Decisions

- **Travel time is a fixed buffer.** It is simple and easy to explain. Real driving times from a maps service are a later goal.
- **The price is saved with the booking.** Changing a service’s price later must not change past revenue.
- **Times are stored with a time zone and shown in Toronto time.** Opening hours stay correct when the clocks change.
- **One detailer first.** The table already has a `detailer_id`, so more can be added later.

## Privacy and security

- Customer names, phone numbers and addresses appear only on the detailer’s pages.
- Passwords are hashed. Secrets come from environment variables and are never committed.
- Cancel links use a long random token, not the booking number.
- The public demo uses made-up customers.

## Testing

- **Booking rules:** opening hours, days off, travel time and jobs that end exactly when the next begins.
- **Double booking:** 20 requests for the same time are sent at once. Exactly one succeeds and 19 receive `409`.
- **Cancelling:** a cancelled time can be booked again.
- **Clock changes:** opening hours stay correct on the days the clocks change.
- **Access:** customers cannot open the detailer’s pages.
- **Dashboard:** totals match a small set of bookings added up by hand.

Database tests run against a real PostgreSQL in a container, because the overlap rule does not exist in simpler test databases.

## Roadmap

- [ ] **Milestone 1, one booking:** project setup, services, availability, creating a booking, the overlap rule
- [ ] **Milestone 2, tests:** booking rules, the 20-requests test, automatic checks on every push
- [ ] **Milestone 3, customer page:** pick a service and time, book, cancel with a link
- [ ] **Milestone 4, detailer pages:** login, daily schedule, services and hours, dashboard
- [ ] **Milestone 5, live:** Docker, AWS, a demo with sample data, screenshots in this file

### Later goals
1. Deposits, using the payment provider’s test mode
2. Reminder emails
3. Driving times from a maps service
4. More than one detailer

## Setup

Setup steps are added here in Milestone 1, once there is something to run.

## Author

Haroun Aiaydeh
