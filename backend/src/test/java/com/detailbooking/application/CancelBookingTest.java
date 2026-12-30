package com.detailbooking.application;

import static com.detailbooking.application.Fixtures.DETAILER;
import static com.detailbooking.application.Fixtures.NOW;
import static com.detailbooking.application.Fixtures.RULES;
import static com.detailbooking.application.Fixtures.SAM;
import static com.detailbooking.application.Fixtures.WASH;
import static com.detailbooking.application.Fixtures.toronto;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;

import com.detailbooking.application.port.CustomerBookings;
import com.detailbooking.domain.Booking;
import com.detailbooking.domain.BookingNotCancellableException;
import com.detailbooking.domain.BookingStatus;
import java.util.Optional;
import org.junit.jupiter.api.Test;

class CancelBookingTest {

    private static final String TOKEN = "a-long-random-token";

    @Test
    void returnsTheCancelledBooking() {
        var cancelBooking = new CancelBooking(bookingsWhereCancelling(true), NOW);

        assertThat(cancelBooking.cancel(TOKEN).status()).isEqualTo(BookingStatus.CANCELLED);
    }

    @Test
    void refusesALinkThatIsNotValid() {
        var cancelBooking = new CancelBooking(bookingsWhereCancelling(true), NOW);

        assertThatExceptionOfType(BookingNotFoundException.class).isThrownBy(() -> cancelBooking.cancel("unknown"));
    }

    @Test
    void refusesWhenAnotherRequestCancelledItFirst() {
        var cancelBooking = new CancelBooking(bookingsWhereCancelling(false), NOW);

        assertThatExceptionOfType(BookingNotCancellableException.class).isThrownBy(() -> cancelBooking.cancel(TOKEN));
    }

    private static CustomerBookings bookingsWhereCancelling(boolean works) {
        var start = toronto("2027-05-03T09:00");
        var booking = new Booking(
                DETAILER, WASH, start, RULES.blockFor(start, WASH.length()), SAM, TOKEN, BookingStatus.CONFIRMED);
        return new CustomerBookings() {
            @Override
            public Optional<Booking> find(String cancelToken) {
                return Optional.of(booking).filter(found -> found.cancelToken().equals(cancelToken));
            }

            @Override
            public boolean cancel(String cancelToken) {
                return works;
            }
        };
    }
}
