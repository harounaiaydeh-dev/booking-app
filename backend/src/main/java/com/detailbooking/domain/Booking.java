package com.detailbooking.domain;

import java.time.Instant;

/**
 * A job a customer has booked. It keeps the price and length the customer booked, so changing a service later does
 * not rewrite the past.
 */
public record Booking(
        long detailerId,
        DetailingService service,
        Instant startsAt,
        TimeBlock blocked,
        Customer customer,
        String cancelToken,
        BookingStatus status) {

    /** When the detailer finishes the job, before the drive to the next one. */
    public Instant endsAt() {
        return startsAt.plus(service.length());
    }

    /** The same booking, cancelled. A customer can cancel until the job starts. */
    public Booking cancelledAt(Instant now) {
        if (status == BookingStatus.CANCELLED) {
            throw new BookingNotCancellableException(BookingNotCancellableException.Reason.ALREADY_CANCELLED);
        }
        if (status == BookingStatus.COMPLETED || !now.isBefore(startsAt)) {
            throw new BookingNotCancellableException(BookingNotCancellableException.Reason.ALREADY_STARTED);
        }
        return withStatus(BookingStatus.CANCELLED);
    }

    /** The same booking, completed. The detailer can complete a job once it has started. */
    public Booking completedAt(Instant now) {
        if (status == BookingStatus.CANCELLED) {
            throw new BookingNotCompletableException(BookingNotCompletableException.Reason.CANCELLED);
        }
        if (status == BookingStatus.COMPLETED) {
            throw new BookingNotCompletableException(BookingNotCompletableException.Reason.ALREADY_COMPLETED);
        }
        if (now.isBefore(startsAt)) {
            throw new BookingNotCompletableException(BookingNotCompletableException.Reason.NOT_STARTED);
        }
        return withStatus(BookingStatus.COMPLETED);
    }

    private Booking withStatus(BookingStatus newStatus) {
        return new Booking(detailerId, service, startsAt, blocked, customer, cancelToken, newStatus);
    }
}
