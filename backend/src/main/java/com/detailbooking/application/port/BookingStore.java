package com.detailbooking.application.port;

import com.detailbooking.domain.Booking;

/** Keeps bookings, and never keeps two that overlap for the same detailer. */
public interface BookingStore {

    /** @throws TimeTakenException when another booking already covers part of this time */
    void save(Booking booking);
}
