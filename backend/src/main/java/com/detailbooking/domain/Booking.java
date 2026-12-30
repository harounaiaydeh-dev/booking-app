package com.detailbooking.domain;

import java.time.Instant;

/**
 * A confirmed job. It keeps the service as it was when the customer booked, so a later price change does not rewrite
 * the past.
 */
public record Booking(
        long detailerId,
        DetailingService service,
        Instant startsAt,
        TimeBlock blocked,
        Customer customer,
        String cancelToken) {

    /** When the detailer finishes the job, before the drive to the next one. */
    public Instant endsAt() {
        return startsAt.plus(service.length());
    }
}
