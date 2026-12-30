# 2. The database prevents double bookings, and a lock keeps the refusal clean

## Context

Two customers can book the same time at the same moment. A check in Java before saving is not enough, because both checks can pass before either booking is saved.

## Decision

A PostgreSQL exclusion constraint refuses any booking that overlaps another one for the same detailer. This rule holds whatever the Java code does.

Before saving, the app also locks the detailer’s row, so bookings for one detailer are saved one at a time.

## Why the lock is needed

The constraint alone never let a double booking through. It did not always refuse politely, though. When two overlapping rows are inserted at once, each transaction can wait for the other, and PostgreSQL ends the tie with a deadlock error. The customer would see a server error instead of “that time has just been taken”.

This was measured with 20 open connections racing for the same slots for 15 seconds. The lock in this experiment was an advisory lock, which queues bookings in the same way:

| | Attempts | Saved | Refused as overlapping | Deadlock errors |
|---|---:|---:|---:|---:|
| Constraint only | 33,083 | 447 | 32,586 | 50 |
| Constraint and lock | 52,613 | 751 | 51,862 | 0 |

The app’s own race test runs 50 rounds of 20 simultaneous bookings. It fails with `deadlock detected` if the lock is removed.

## Alternatives

- **Retry after a deadlock.** This works, but PostgreSQL waits one second before it detects a deadlock, so some customers would wait for no reason.
- **Serializable transactions.** These also need retries, and the reason for them is harder to see in the code.

## Consequences

- Bookings for different detailers do not wait for each other.
- The overlap rule only exists in PostgreSQL, so the database tests run against a real one.
