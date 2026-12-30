package com.detailbooking.adapter.persistence;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;

import com.detailbooking.TestDatabase;
import com.detailbooking.application.port.BookedTimes;
import com.detailbooking.application.port.BookingStore;
import com.detailbooking.application.port.CustomerBookings;
import com.detailbooking.application.port.Schedules;
import com.detailbooking.application.port.ServiceCatalog;
import com.detailbooking.application.port.TimeTakenException;
import com.detailbooking.domain.Booking;
import com.detailbooking.domain.BookingStatus;
import com.detailbooking.domain.Customer;
import com.detailbooking.domain.DetailingService;
import com.detailbooking.domain.OpeningHours;
import com.detailbooking.domain.TimeBlock;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.simple.JdbcClient;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.NONE)
@Import(TestDatabase.class)
class PersistenceIT {

    private static final long DETAILER = 1;
    private static final Instant NINE = Instant.parse("2027-05-03T13:00:00Z");
    private static final Customer SAM =
            new Customer("Sam Lee", "sam@example.com", "416-555-0100", "1 Example Street, Toronto");

    @Autowired BookingStore store;
    @Autowired BookedTimes bookedTimes;
    @Autowired CustomerBookings customerBookings;
    @Autowired ServiceCatalog catalog;
    @Autowired Schedules schedules;
    @Autowired JdbcClient jdbc;

    private DetailingService wash;

    @BeforeEach
    void startWithNoBookings() {
        jdbc.sql("TRUNCATE booking, day_off").update();
        wash = catalog.all().getFirst();
    }

    @Test
    void readsTheServicesInPriceOrder() {
        assertThat(catalog.all()).extracting(DetailingService::name)
                .containsExactly("Exterior wash", "Interior detail", "Full detail");
        assertThat(catalog.find(wash.id())).contains(wash);
        assertThat(catalog.find(-1)).isEmpty();
    }

    @Test
    void readsTheWorkingHoursAndDaysOff() {
        var monday = LocalDate.of(2027, 5, 3);
        jdbc.sql("INSERT INTO day_off (detailer_id, date) VALUES (1, ?)").param(monday.plusDays(7)).update();

        var schedule = schedules.forDetailer(DETAILER);

        assertThat(schedule.hoursOn(monday)).contains(new OpeningHours(LocalTime.of(9, 0), LocalTime.of(17, 0)));
        assertThat(schedule.hoursOn(monday.plusDays(7))).isEmpty();
        assertThat(schedule.hoursOn(monday.minusDays(1))).isEmpty();
    }

    @Test
    void remembersABookingAndThePriceItWasMadeAt() {
        store.save(bookingAt(NINE));

        assertThat(bookedTimes.overlapping(DETAILER, dayOf(NINE)))
                .containsExactly(new TimeBlock(NINE, NINE.plus(Duration.ofMinutes(90))));
        assertThat(jdbc.sql("SELECT price_cents FROM booking").query(Long.class).single())
                .isEqualTo(wash.price().cents());
    }

    @Test
    void refusesABookingThatOverlapsAnother() {
        store.save(bookingAt(NINE));

        assertThatExceptionOfType(TimeTakenException.class)
                .isThrownBy(() -> store.save(bookingAt(NINE.plus(Duration.ofMinutes(60)))));
        assertThat(countBookings()).isEqualTo(1);
    }

    @Test
    void allowsABookingThatStartsExactlyWhenTheLastBlockEnds() {
        store.save(bookingAt(NINE));

        assertThatCode(() -> store.save(bookingAt(NINE.plus(Duration.ofMinutes(90))))).doesNotThrowAnyException();
    }

    @Test
    void opensTheTimeAgainWhenABookingIsCancelled() {
        var booking = bookingAt(NINE);
        store.save(booking);

        assertThat(customerBookings.cancel(booking.cancelToken())).isTrue();

        assertThat(bookedTimes.overlapping(DETAILER, dayOf(NINE))).isEmpty();
        assertThatCode(() -> store.save(bookingAt(NINE))).doesNotThrowAnyException();
    }

    @Test
    void cancelsABookingOnlyOnce() {
        var booking = bookingAt(NINE);
        store.save(booking);

        assertThat(customerBookings.cancel(booking.cancelToken())).isTrue();
        assertThat(customerBookings.cancel(booking.cancelToken())).isFalse();
        assertThat(customerBookings.cancel("unknown")).isFalse();
    }

    @Test
    void findsABookingByItsTokenWithThePriceItWasMadeAt() {
        var booking = bookingAt(NINE);
        store.save(booking);
        jdbc.sql("UPDATE service SET price_cents = price_cents + 1000 WHERE id = ?").param(wash.id()).update();

        try {
            assertThat(customerBookings.find(booking.cancelToken())).contains(booking);
            assertThat(customerBookings.find("unknown")).isEmpty();
        } finally {
            jdbc.sql("UPDATE service SET price_cents = price_cents - 1000 WHERE id = ?").param(wash.id()).update();
        }
    }

    /** Repeated for many times of day because, without the lock, only some races end in a database deadlock. */
    @Test
    void letsExactlyOneOfTwentySimultaneousBookingsThrough() throws Exception {
        int customers = 20;
        int rounds = 50;
        var everyoneReady = new CyclicBarrier(customers);

        try (var threads = Executors.newFixedThreadPool(customers)) {
            for (int round = 0; round < rounds; round++) {
                var booking = NINE.plus(Duration.ofHours(2L * round));
                Callable<Boolean> attempt = () -> {
                    everyoneReady.await();
                    try {
                        store.save(bookingAt(booking));
                        return true;
                    } catch (TimeTakenException e) {
                        return false;
                    }
                };
                var attempts = new ArrayList<Future<Boolean>>();
                for (int customer = 0; customer < customers; customer++) {
                    attempts.add(threads.submit(attempt));
                }
                int accepted = 0;
                for (var result : attempts) {
                    accepted += result.get() ? 1 : 0;
                }
                assertThat(accepted).isEqualTo(1);
            }
        }
        assertThat(countBookings()).isEqualTo(rounds);
    }

    private Booking bookingAt(Instant start) {
        var blocked = new TimeBlock(start, start.plus(wash.length()).plus(Duration.ofMinutes(30)));
        return new Booking(DETAILER, wash, start, blocked, SAM, UUID.randomUUID().toString(), BookingStatus.CONFIRMED);
    }

    private static TimeBlock dayOf(Instant start) {
        return new TimeBlock(start.minus(Duration.ofHours(12)), start.plus(Duration.ofHours(12)));
    }

    private long countBookings() {
        return jdbc.sql("SELECT count(*) FROM booking").query(Long.class).single();
    }
}
