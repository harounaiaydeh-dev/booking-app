package com.detailbooking.domain;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;

import com.detailbooking.domain.BookingNotCancellableException.Reason;
import java.time.Duration;
import java.time.Instant;
import org.junit.jupiter.api.Test;

class BookingTest {

    private static final Instant START = Instant.parse("2027-05-03T13:00:00Z");

    @Test
    void canBeCancelledUntilTheJobStarts() {
        assertThat(booking(BookingStatus.CONFIRMED).cancelledAt(START.minusSeconds(1)))
                .isEqualTo(booking(BookingStatus.CANCELLED));
    }

    @Test
    void cannotBeCancelledOnceTheJobStarts() {
        assertRefused(BookingStatus.CONFIRMED, START, Reason.ALREADY_STARTED);
        assertRefused(BookingStatus.COMPLETED, START.plus(Duration.ofHours(2)), Reason.ALREADY_STARTED);
    }

    @Test
    void cannotBeCancelledTwice() {
        assertRefused(BookingStatus.CANCELLED, START.minusSeconds(1), Reason.ALREADY_CANCELLED);
        assertRefused(BookingStatus.CANCELLED, START.plusSeconds(1), Reason.ALREADY_CANCELLED);
    }

    private static void assertRefused(BookingStatus status, Instant now, Reason reason) {
        assertThatExceptionOfType(BookingNotCancellableException.class)
                .isThrownBy(() -> booking(status).cancelledAt(now))
                .satisfies(e -> assertThat(e.reason()).isEqualTo(reason));
    }

    private static Booking booking(BookingStatus status) {
        return new Booking(
                1,
                new DetailingService(7, "Exterior wash", new Price(8000), Duration.ofHours(1)),
                START,
                new TimeBlock(START, START.plus(Duration.ofMinutes(90))),
                new Customer("Sam Lee", "sam@example.com", "416-555-0100", "1 Example Street, Toronto"),
                "a-long-random-token",
                status);
    }
}
