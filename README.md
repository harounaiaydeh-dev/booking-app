# Detail Booking

A web app where customers book a mobile car detailer and the detailer runs the day from one schedule.

[![Checks](https://github.com/harounaiaydeh-dev/booking-app/actions/workflows/checks.yml/badge.svg)](https://github.com/harounaiaydeh-dev/booking-app/actions/workflows/checks.yml)

> **Status:** customers can book and cancel, and the detailer can run the business from their own pages. It is not online yet, but [one file starts everything](#setup) on your own computer. The [roadmap](#roadmap) shows what is finished.

![The main page: a car that is clean on the left and muddy on the right, with the next open time below it](docs/pictures/main-page.webp)

| | |
|---|---|
| ![Three services with their prices, and the open days and times below them](docs/pictures/booking.webp) | ![The page for the address and name, with a car that is half clean](docs/pictures/details.webp) |
| **Choosing a job.** Only times that really work are on offer. | **Giving the details.** Every good answer cleans more of the car. |
| ![The detailer’s day: three jobs with the drives between them](docs/pictures/schedule.webp) | ![The dashboard: revenue by month, repeat customers and popular services](docs/pictures/dashboard.webp) |
| **The detailer’s day,** with the drive after each job. | **The dashboard,** with the last 12 months. |

The customers and figures in these pictures are made up.

## The problem

I founded and ran a mobile detailing business that served about 100 clients. A mobile detailer has a problem a shop does not: the detailer drives to the customer. A booking takes up the time of the job plus the time needed to reach the next one.

This app shows customers only the times that really work. It also stops two people from booking the same one.

## What it does

### UC1: Book a job
- **Main flow:** The main page shows examples of the work, the prices, the opening hours and the next open time. There the customer picks a service, a date and an open time. On the next page they enter their name, contact details and address. The app confirms the booking.
- **Error cases:** The time was just taken by someone else; the time is in the past or outside working hours; a required field is missing.

### UC2: Cancel a booking
- **Main flow:** The customer opens the private link from their confirmation and cancels. The time becomes available again.
- **Error cases:** The link is not valid; the booking is already cancelled; the job has already started.

### UC3: See the day (detailer)
- **Main flow:** The detailer logs in and sees the day’s jobs in order, with the service, address and customer details. A finished job can be marked as completed.
- **Error cases:** Wrong login; a cancelled job cannot be completed.

### UC4: Manage services and hours (detailer)
- **Main flow:** The detailer sets each service’s price, length and description, the weekly working hours and any days off.
- **Error cases:** A price or length that is not positive; a closing time before the opening time.

### UC5: See how the business is doing (detailer)
- **Main flow:** The dashboard shows revenue by month, the most popular services, repeat customers and the cancellation rate.
- **Error cases:** No completed jobs yet, which the page says clearly.

## How it is built

```
Browser (React)  ->  REST API (Spring Boot)  ->  PostgreSQL
```

The backend follows Clean Architecture. Dependencies point inwards only, towards the booking rules:

```
config              connects the parts
  adapter.web           REST controllers
  adapter.persistence   PostgreSQL
  adapter.security      login and random cancel tokens
    application         one class per use case, and the interfaces it needs
      domain            booking rules in plain Java
```

The use cases define the interfaces they need, such as `BookingStore`, and the database code implements them. A [test](backend/src/test/java/com/detailbooking/ArchitectureTest.java) fails the build if an inner layer ever depends on an outer one.

Good places to start reading:
- [`BookingRules`](backend/src/main/java/com/detailbooking/domain/BookingRules.java) decides when a job can start, and finds the next open time.
- [`BookJob`](backend/src/main/java/com/detailbooking/application/BookJob.java) is the use case for making a booking.
- [`JpaBookings`](backend/src/main/java/com/detailbooking/adapter/persistence/JpaBookings.java) prevents double bookings.
- [`MainPage`](frontend/src/pages/MainPage.tsx) is what customers see first, and [`CustomerPages`](frontend/src/pages/CustomerPages.tsx) leads them from there through booking. All calls to the backend go through [`bookingApi`](frontend/src/api/bookingApi.ts).
- [`BusinessStats`](backend/src/main/java/com/detailbooking/domain/BusinessStats.java) works out the dashboard figures.
- [`SecurityConfig`](backend/src/main/java/com/detailbooking/adapter/security/SecurityConfig.java) keeps everyone else out of the detailer’s pages.

| Purpose | Tool |
|---------|------|
| Backend | Java 21, Spring Boot 4, Spring Security |
| Database | PostgreSQL, with Flyway for schema changes |
| Frontend | React, TypeScript, Vite |
| Tests | JUnit, Testcontainers, ArchUnit, Playwright |
| Local database | Docker |
| Automation | GitHub Actions |

The booking rules do not depend on the web or the database. They are tested on their own.

## API

| Method | Path | Who | What it does |
|--------|------|-----|--------------|
| `GET` | `/api/services` | Anyone | Lists services with price, length and what is included |
| `GET` | `/api/hours` | Anyone | Shows the usual opening hours |
| `GET` | `/api/availability?serviceId=1&date=2027-05-03` | Anyone | Lists open times |
| `GET` | `/api/availability/next?serviceId=1` | Anyone | Finds the first open time on any day |
| `POST` | `/api/bookings` | Anyone | Creates a booking |
| `GET` | `/api/bookings/{token}` | Customer with the link | Shows a booking |
| `POST` | `/api/bookings/{token}/cancel` | Customer with the link | Cancels a booking |
| `POST` | `/api/admin/login` | Anyone | Logs the detailer in |
| `POST` | `/api/admin/logout` | Detailer | Logs out |
| `GET` | `/api/admin/session` | Detailer | Confirms that the login is still valid |
| `GET` | `/api/admin/schedule?date=2027-05-03` | Detailer | Lists the day’s jobs |
| `POST` | `/api/admin/bookings/{id}/complete` | Detailer | Marks a job as completed |
| `PUT` | `/api/admin/services/{id}` | Detailer | Changes a service’s price, length and description |
| `GET` | `/api/admin/hours` | Detailer | Shows the working hours and days off |
| `PUT` | `/api/admin/hours` | Detailer | Sets the working hours for the week |
| `PUT` | `/api/admin/days-off/{date}` | Detailer | Adds a day off, and says how many jobs are already booked |
| `DELETE` | `/api/admin/days-off/{date}` | Detailer | Removes a day off |
| `GET` | `/api/admin/stats` | Detailer | Returns the dashboard figures |

When a request is refused, the status code says why:

| Status | Meaning |
|--------|---------|
| `400` | A detail is missing or not valid. The response names each one. |
| `401` | The detailer is not logged in, or the login is wrong. |
| `403` | The change did not come from the app’s own pages. |
| `404` | The service or job does not exist, or the booking link is not valid. |
| `409` | The time has just been taken, so the page can ask the customer to choose another. When cancelling: the booking is already cancelled, or the job has started. When completing: the job is cancelled, already completed or has not started. |
| `422` | The time is in the past, outside working hours or not one of the start times. For a day off: customers cannot book that date anyway. |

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
    CONSTRAINT booking_no_overlap EXCLUDE USING gist (
        detailer_id WITH =,
        tstzrange(starts_at, blocked_until) WITH &&
    ) WHERE (status <> 'CANCELLED')
);
```

`blocked_until` is the end of the job plus travel time. A job may start at the exact moment the previous block ends. Cancelled bookings are ignored, so their time opens up again.

The rule alone is safe, but not always polite. When bookings race, PostgreSQL can end the tie with a deadlock error, which the customer would see as a crash. The app therefore saves bookings for one detailer one at a time. The [measurements](docs/decisions/0002-preventing-double-bookings.md) show the difference.

This table shows only the columns the rule needs. The full table also stores the service, the price at the time of booking and the customer.

## Decisions

The two biggest decisions have their own pages: [Clean Architecture](docs/decisions/0001-clean-architecture.md) and [preventing double bookings](docs/decisions/0002-preventing-double-bookings.md).

- **Travel time is a fixed buffer.** It is simple and easy to explain. Real driving times from a maps service are a later goal.
- **Jobs start on the half hour and end by closing time.** The drive home may run past closing time.
- **Bookings open one year ahead.** This is a setting, like the travel time and the time between starts.
- **The price is saved with the booking.** Changing a service’s price later must not change past revenue.
- **Times are stored with a time zone and shown in Toronto time.** Opening hours stay correct when the clocks change.
- **The next open time is one request.** The backend goes through the days with the same rules that decide every other open time, so the page never has to ask about one day after another.
- **What a service includes is not a booking rule.** The text sits next to the service instead of inside it, so the innermost layer knows only what it needs.
- **Revenue counts completed jobs only,** in the month the job took place. The dashboard covers the last 12 months.
- **A repeat customer has more than one completed job.** Customers have no account, so they are recognised by email address.
- **A new day off keeps the jobs already booked.** The page tells the detailer how many there are, because only a phone call can settle those.
- **The login is a session cookie, not a token kept by the page.** Code running in the page cannot read the cookie, and logging out ends the session at once.
- **One detailer first.** The table already has a `detailer_id`, so more can be added later.

## Privacy and security

- Customer names, phone numbers and addresses appear only on the detailer’s pages.
- Passwords are hashed. Secrets come from environment variables and are never committed.
- Every address under `/api/admin` needs a login, including any added later.
- The login cookie is not sent along with requests that other sites start, and each change also needs a token that only the app’s own pages can read.
- Cancel links use a long random token, not the booking number.

## Testing

- **Booking rules:** opening hours, days off, travel time and jobs that end exactly when the next begins.
- **Double booking:** 20 requests for the same time are sent at once. Exactly one succeeds and 19 receive `409`.
- **Cancelling:** a cancelled time can be booked again. A booking cannot be cancelled twice, or after the job starts.
- **Clock changes:** opening hours stay correct on the days the clocks change.
- **Bad input:** missing details, impossible dates and text the database cannot store are refused with a clear message.
- **Customer pages:** a real browser books, cancels, goes back to change the job, meets a time that was just taken and loses its connection, at computer and phone size.
- **Next open time:** it skips closed days and booked times, and says so when everything is booked.
- **Main page:** it shows the opening hours and the next open time that the backend sends, and every link leads to the right part of the page.
- **The car:** the dirt can be dragged off with a mouse or the keyboard, and every good answer cleans more of it.
- **Access:** every detailer address refuses visitors who are not logged in, and changes that another site tries to trigger.
- **Dashboard:** totals match a small set of bookings added up by hand.
- **Detailer pages:** a real browser logs in and out, completes a job, changes a service, corrects working hours and adds a day off.
- **Architecture:** the booking rules never depend on the web, the database or Spring.

Database tests run against a real PostgreSQL in a container, because the overlap rule does not exist in simpler test databases.

## Roadmap

- [x] **Milestone 1, one booking:** project setup, services, availability, creating a booking, the overlap rule
- [x] **Milestone 2, tests:** booking rules, the 20-requests test, automatic checks on every push
- [x] **Milestone 3, customer pages:** pick a service and time, book, cancel with a link
- [x] **Milestone 4, detailer pages:** login, daily schedule, services and hours, dashboard
- [x] **One main page for customers:** the work, prices, opening hours, common questions and booking together
- [ ] **Milestone 5, live:** Docker, AWS and a demo with sample data

### Later goals
1. Deposits, using the payment provider’s test mode
2. Reminder emails
3. Driving times from a maps service
4. More than one detailer
5. Cancelling a job from the detailer’s pages, for bad weather or illness

## Setup

You need Java 21, Node.js 22 and Docker.

On a Mac, double-click [`start.command`](start.command). It does all the steps below and opens the site. Ctrl+C stops everything again. On Linux, run `./start.command` in a terminal.

To do it step by step instead:

1. Create your settings file, then choose your own passwords in it:

   ```bash
   cp .env.example .env
   ```

2. Start the database:

   ```bash
   docker compose up --detach --wait
   ```

3. Start the backend:

   ```bash
   cd backend && ./mvnw spring-boot:run
   ```

4. In another terminal, start the web pages, then open `http://localhost:5173`:

   ```bash
   cd frontend && npm ci && npm run dev
   ```

The detailer’s pages are at `http://localhost:5173/detailer`. Log in with the email and password from your `.env` file.

The app starts with three example services and working hours from Monday to Saturday, 9:00 to 17:00.

### Running the tests

From the `backend` folder, run the fast tests, which take a few seconds and need no database:

```bash
./mvnw test
```

Run every backend test, including those that start a real PostgreSQL in Docker:

```bash
./mvnw verify
```

From the `frontend` folder, install the test browser once:

```bash
npx playwright install chromium
```

Run the browser tests, with the database from step 2 running. They start the backend and the web pages if needed:

```bash
npm test
```

## Author

Haroun Aiaydeh
