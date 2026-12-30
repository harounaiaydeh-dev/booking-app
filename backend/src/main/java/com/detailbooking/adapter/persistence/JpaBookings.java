package com.detailbooking.adapter.persistence;

import com.detailbooking.application.port.BookedTimes;
import com.detailbooking.application.port.BookingStore;
import com.detailbooking.application.port.TimeTakenException;
import com.detailbooking.domain.Booking;
import com.detailbooking.domain.TimeBlock;
import java.sql.SQLException;
import java.util.List;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
class JpaBookings implements BookingStore, BookedTimes {

    /** PostgreSQL’s code for “this row overlaps another one”. */
    private static final String EXCLUSION_VIOLATION = "23P01";

    private final BookingRepository bookings;
    private final DetailerRepository detailers;

    JpaBookings(BookingRepository bookings, DetailerRepository detailers) {
        this.bookings = bookings;
        this.detailers = detailers;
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
            bookings.saveAndFlush(BookingEntity.confirmed(booking));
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

    private static boolean isOverlap(DataIntegrityViolationException e) {
        return e.getMostSpecificCause() instanceof SQLException cause
                && EXCLUSION_VIOLATION.equals(cause.getSQLState());
    }
}
