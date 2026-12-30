package com.detailbooking.application.port;

import com.detailbooking.domain.Booking;

/** A saved booking, with the number the detailer’s pages use to refer to it. */
public record BookedJob(long id, Booking booking) {}
