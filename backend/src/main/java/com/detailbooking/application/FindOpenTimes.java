package com.detailbooking.application;

import com.detailbooking.application.port.BookedTimes;
import com.detailbooking.application.port.Schedules;
import com.detailbooking.application.port.ServiceCatalog;
import com.detailbooking.domain.BookingRules;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public class FindOpenTimes {

    private final long detailerId;
    private final ServiceCatalog catalog;
    private final Schedules schedules;
    private final BookedTimes bookedTimes;
    private final BookingRules rules;
    private final Clock clock;

    public FindOpenTimes(
            long detailerId,
            ServiceCatalog catalog,
            Schedules schedules,
            BookedTimes bookedTimes,
            BookingRules rules,
            Clock clock) {
        this.detailerId = detailerId;
        this.catalog = catalog;
        this.schedules = schedules;
        this.bookedTimes = bookedTimes;
        this.rules = rules;
        this.clock = clock;
    }

    /** The times a customer can start this service on this date, earliest first. */
    public List<Instant> on(LocalDate date, long serviceId) {
        var service = catalog.find(serviceId).orElseThrow(() -> new ServiceNotFoundException(serviceId));
        var now = clock.instant();
        if (!rules.acceptsBookingsOn(date, now)) {
            return List.of();
        }
        var booked = bookedTimes.overlapping(detailerId, rules.windowFor(date));
        return rules.openStarts(date, service.length(), schedules.forDetailer(detailerId), booked, now);
    }
}
