package com.detailbooking.application.port;

import com.detailbooking.domain.Booking;
import java.util.Optional;

/** Reaches one booking through the token in the customer’s private link. */
public interface CustomerBookings {

    Optional<Booking> find(String cancelToken);

    /** Returns false when the booking is no longer confirmed, for example because another request cancelled it. */
    boolean cancel(String cancelToken);
}
