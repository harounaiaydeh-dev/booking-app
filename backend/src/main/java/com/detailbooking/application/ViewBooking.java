package com.detailbooking.application;

import com.detailbooking.application.port.CustomerBookings;
import com.detailbooking.domain.Booking;

public class ViewBooking {

    private final CustomerBookings bookings;

    public ViewBooking(CustomerBookings bookings) {
        this.bookings = bookings;
    }

    public Booking byToken(String cancelToken) {
        return bookings.find(cancelToken).orElseThrow(BookingNotFoundException::new);
    }
}
