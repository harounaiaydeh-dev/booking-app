package com.detailbooking.adapter.persistence;

import com.detailbooking.application.port.BookedTimes;
import com.detailbooking.application.port.BookingStore;
import com.detailbooking.application.port.CustomerBookings;
import com.detailbooking.application.port.TimeTakenException;
import com.detailbooking.domain.Booking;
import com.detailbooking.domain.TimeBlock;
import java.sql.SQLException;
import java.util.List;
import java.util.Optional;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
class JpaBookings implements BookingStore, BookedTimes, CustomerBookings {

    /** PostgreSQL’s code for “this row overlaps another one”. */
    private static final String EXCLUSION_VIOLATION = "23P01";

    private final BookingRepository bookings;
    private final DetailerRepository detailers;
    private final ServiceRepository services;

    JpaBookings(BookingRepository bookings, DetailerRepository detailers, ServiceRepository services) {
        this.bookings = bookings;
        this.detailers = detailers;
        this.services = services;
    }

    /**
     * The overlap rule in the database is what prevents a double booking. The lock is there because PostgreSQL can
     * end a tie between simultaneous bookings with a deadlock error, which the customer would see as a crash.
     */
    @Override
    @Transactional
    public void save(Booking booking) {
        detailers.findLockedById(booking.detailerId()).orElseThrow();
        try {
            bookings.saveAndFlush(BookingEntity.from(booking));
        } catch (DataIntegrityViolationException e) {
            if (isOverlap(e)) {
                throw new TimeTakenException();
            }
            throw e;
        }
    }

    @Override
    public List<TimeBlock> overlapping(long detailerId, TimeBlock window) {
        return bookings.findActiveOverlapping(detailerId, window.start(), window.end()).stream()
                .map(BookingEntity::block)
                .toList();
    }

    @Override
    public Optional<Booking> find(String cancelToken) {
        return bookings.findByCancelToken(cancelToken)
                .map(booking -> booking.toDomain(services.findById(booking.serviceId()).orElseThrow().name()));
    }

    @Override
    @Transactional
    public boolean cancel(String cancelToken) {
        return bookings.cancelIfConfirmed(cancelToken) == 1;
    }

    private static boolean isOverlap(DataIntegrityViolationException e) {
        return e.getMostSpecificCause() instanceof SQLException cause
                && EXCLUSION_VIOLATION.equals(cause.getSQLState());
    }
}
