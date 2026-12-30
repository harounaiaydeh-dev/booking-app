package com.detailbooking.domain;

import java.time.LocalTime;

/** The working hours of one day, in the detailer’s local time. */
public record OpeningHours(LocalTime opensAt, LocalTime closesAt) {

    public OpeningHours {
        if (!closesAt.isAfter(opensAt)) {
            throw new IllegalArgumentException("Closing time must be after opening time");
        }
    }
}
