package com.detailbooking.domain;

import static com.detailbooking.domain.BookingStatus.CANCELLED;
import static com.detailbooking.domain.BookingStatus.COMPLETED;
import static com.detailbooking.domain.BookingStatus.CONFIRMED;
import static org.assertj.core.api.Assertions.assertThat;

import com.detailbooking.domain.BusinessStats.MonthRevenue;
import com.detailbooking.domain.BusinessStats.ServiceCount;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.ZoneId;
import java.util.List;
import org.junit.jupiter.api.Test;

class BusinessStatsTest {

    private static final ZoneId TORONTO = ZoneId.of("America/Toronto");
    private static final YearMonth FEBRUARY = YearMonth.of(2027, 2);
    private static final YearMonth APRIL = YearMonth.of(2027, 4);
    private static final String WASH = "Exterior wash";
    private static final String INTERIOR = "Interior detail";

    /** Small enough to add up by hand. */
    private static final List<Booking> BOOKINGS = List.of(
            booking("2027-02-10T09:00", WASH, 8000, "sam@example.com", COMPLETED),
            booking("2027-02-28T23:30", WASH, 8000, "priya@example.com", COMPLETED),
            booking("2027-04-05T09:00", INTERIOR, 15000, "Sam@Example.com", COMPLETED),
            booking("2027-04-06T09:00", WASH, 9000, "maria@example.com", COMPLETED),
            booking("2027-04-07T09:00", INTERIOR, 15000, "tom@example.com", CANCELLED),
            booking("2027-04-08T09:00", INTERIOR, 15000, "priya@example.com", CONFIRMED));

    private final BusinessStats stats = BusinessStats.of(BOOKINGS, FEBRUARY, APRIL, TORONTO);

    @Test
    void addsUpCompletedJobsInTheMonthTheyTookPlace() {
        // 28 February at 23:30 in Toronto is already March in UTC. March itself had no jobs.
        assertThat(stats.revenue()).containsExactly(
                new MonthRevenue(FEBRUARY, 16000),
                new MonthRevenue(YearMonth.of(2027, 3), 0),
                new MonthRevenue(APRIL, 24000));
    }

    @Test
    void ranksServicesByCompletedJobs() {
        assertThat(stats.popularServices()).containsExactly(new ServiceCount(WASH, 3), new ServiceCount(INTERIOR, 1));
    }

    @Test
    void countsACustomerAsRepeatAfterTwoCompletedJobsWhateverTheCapitalsInTheirEmail() {
        assertThat(stats.customers()).isEqualTo(3);
        assertThat(stats.repeatCustomers()).isEqualTo(1);
    }

    @Test
    void comparesCancelledBookingsWithAllBookings() {
        assertThat(stats.bookings()).isEqualTo(6);
        assertThat(stats.cancelledBookings()).isEqualTo(1);
    }

    @Test
    void isAllZerosWithoutBookings() {
        var empty = BusinessStats.of(List.of(), APRIL, APRIL, TORONTO);

        assertThat(empty).isEqualTo(new BusinessStats(List.of(new MonthRevenue(APRIL, 0)), List.of(), 0, 0, 0, 0));
    }

    private static Booking booking(String start, String service, long cents, String email, BookingStatus status) {
        Instant startsAt = LocalDateTime.parse(start).atZone(TORONTO).toInstant();
        return new Booking(
                1,
                new DetailingService(7, service, new Price(cents), Duration.ofHours(1)),
                startsAt,
                new TimeBlock(startsAt, startsAt.plus(Duration.ofMinutes(90))),
                new Customer("Sam Lee", email, "416-555-0100", "1 Example Street, Toronto"),
                "token",
                status);
    }
}
