package com.detailbooking.application;

import com.detailbooking.application.port.CustomerBookings;
import com.detailbooking.domain.Booking;
import com.detailbooking.domain.BookingNotCancellableException;
import com.detailbooking.domain.BookingNotCancellableException.Reason;
import java.time.Clock;

public class CancelBooking {

    private final CustomerBookings bookings;
    private final Clock clock;

    public CancelBooking(CustomerBookings bookings, Clock clock) {
        this.bookings = bookings;
        this.clock = clock;
    }

    /** Cancels the booking, which opens its time again for other customers. */
    public Booking cancel(String cancelToken) {
        var cancelled = bookings.find(cancelToken)
                .orElseThrow(BookingNotFoundException::new)
                .cancelledAt(clock.instant());
        if (!bookings.cancel(cancelToken)) {
            throw new BookingNotCancellableException(Reason.ALREADY_CANCELLED);
        }
        return cancelled;
    }
}
