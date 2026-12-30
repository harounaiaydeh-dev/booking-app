package com.detailbooking.application;

import com.detailbooking.application.port.BookingStore;
import com.detailbooking.application.port.CancelTokens;
import com.detailbooking.application.port.Schedules;
import com.detailbooking.application.port.ServiceCatalog;
import com.detailbooking.domain.Booking;
import com.detailbooking.domain.BookingRules;
import com.detailbooking.domain.BookingStatus;
import com.detailbooking.domain.Customer;
import java.time.Clock;
import java.time.Instant;

public class BookJob {

    public record Request(long serviceId, Instant startsAt, Customer customer) {}

    private final long detailerId;
    private final ServiceCatalog catalog;
    private final Schedules schedules;
    private final BookingStore store;
    private final CancelTokens cancelTokens;
    private final BookingRules rules;
    private final Clock clock;

    public BookJob(
            long detailerId,
            ServiceCatalog catalog,
            Schedules schedules,
            BookingStore store,
            CancelTokens cancelTokens,
            BookingRules rules,
            Clock clock) {
        this.detailerId = detailerId;
        this.catalog = catalog;
        this.schedules = schedules;
        this.store = store;
        this.cancelTokens = cancelTokens;
        this.rules = rules;
        this.clock = clock;
    }

    /**
     * Confirms a booking.
     *
     * <p>It does not check for other bookings first. Two customers could both pass such a check, so the store makes
     * that decision while saving.
     */
    public Booking book(Request request) {
        var service = catalog.find(request.serviceId())
                .orElseThrow(() -> new ServiceNotFoundException(request.serviceId()));
        rules.requireBookable(
                request.startsAt(), service.length(), schedules.forDetailer(detailerId), clock.instant());

        var booking = new Booking(
                detailerId,
                service,
                request.startsAt(),
                rules.blockFor(request.startsAt(), service.length()),
                request.customer(),
                cancelTokens.next(),
                BookingStatus.CONFIRMED);
        store.save(booking);
        return booking;
    }
}
