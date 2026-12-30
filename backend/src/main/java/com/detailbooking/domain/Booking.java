package com.detailbooking.domain;

import com.detailbooking.domain.BookingNotCancellableException.Reason;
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
            throw new BookingNotCancellableException(Reason.ALREADY_CANCELLED);
        }
        if (status == BookingStatus.COMPLETED || !now.isBefore(startsAt)) {
            throw new BookingNotCancellableException(Reason.ALREADY_STARTED);
        }
        return new Booking(detailerId, service, startsAt, blocked, customer, cancelToken, BookingStatus.CANCELLED);
    }
}
