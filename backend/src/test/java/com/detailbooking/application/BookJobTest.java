package com.detailbooking.application;

import static com.detailbooking.application.Fixtures.DETAILER;
import static com.detailbooking.application.Fixtures.MONDAYS_NINE_TO_NOON;
import static com.detailbooking.application.Fixtures.NOW;
import static com.detailbooking.application.Fixtures.RULES;
import static com.detailbooking.application.Fixtures.WASH;
import static com.detailbooking.application.Fixtures.toronto;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;

import com.detailbooking.domain.Booking;
import com.detailbooking.domain.Customer;
import com.detailbooking.domain.TimeBlock;
import com.detailbooking.domain.TimeNotBookableException;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;

class BookJobTest {

    private static final Customer SAM =
            new Customer("Sam Lee", "sam@example.com", "416-555-0100", "1 Example Street, Toronto");

    private final List<Booking> saved = new ArrayList<>();

    private final BookJob bookJob = new BookJob(
            DETAILER, Fixtures.catalogOf(WASH), detailerId -> MONDAYS_NINE_TO_NOON,
            saved::add, () -> "a-long-random-token", RULES, NOW);

    @Test
    void savesTheBookingWithItsPriceAndTravelTime() {
        var start = toronto("2027-05-03T09:00");

        var booking = bookJob.book(new BookJob.Request(WASH.id(), start, SAM));

        assertThat(saved).containsExactly(booking);
        assertThat(booking).isEqualTo(new Booking(
                DETAILER, WASH, start, new TimeBlock(start, toronto("2027-05-03T10:30")), SAM, "a-long-random-token"));
        assertThat(booking.endsAt()).isEqualTo(toronto("2027-05-03T10:00"));
    }

    @Test
    void savesNothingWhenTheTimeBreaksARule() {
        assertThatExceptionOfType(TimeNotBookableException.class).isThrownBy(
                () -> bookJob.book(new BookJob.Request(WASH.id(), toronto("2027-05-03T08:00"), SAM)));
        assertThat(saved).isEmpty();
    }

    @Test
    void savesNothingForAnUnknownService() {
        assertThatExceptionOfType(ServiceNotFoundException.class).isThrownBy(
                () -> bookJob.book(new BookJob.Request(99, toronto("2027-05-03T09:00"), SAM)));
        assertThat(saved).isEmpty();
    }
}
