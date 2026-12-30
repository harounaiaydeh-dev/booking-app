package com.detailbooking.application;

import static com.detailbooking.application.Fixtures.DETAILER;
import static com.detailbooking.application.Fixtures.MONDAY;
import static com.detailbooking.application.Fixtures.NOW;
import static com.detailbooking.application.Fixtures.RULES;
import static com.detailbooking.application.Fixtures.SAM;
import static com.detailbooking.application.Fixtures.WASH;
import static com.detailbooking.application.Fixtures.toronto;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;

import com.detailbooking.application.port.BookedJob;
import com.detailbooking.application.port.ScheduleEditor;
import com.detailbooking.domain.Booking;
import com.detailbooking.domain.BookingStatus;
import com.detailbooking.domain.OpeningHours;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class AddDayOffTest {

    private final List<LocalDate> daysOff = new ArrayList<>();
    private final AddDayOff addDayOff = new AddDayOff(
            DETAILER, new RecordingEditor(), (detailerId, window) -> List.of(
                    job(1, BookingStatus.CONFIRMED), job(2, BookingStatus.CANCELLED), job(3, BookingStatus.CONFIRMED)),
            RULES, NOW);

    @Test
    void saysHowManyJobsAreStillBookedThatDay() {
        assertThat(addDayOff.on(MONDAY)).isEqualTo(2);
        assertThat(daysOff).containsExactly(MONDAY);
    }

    @Test
    void refusesADateThatCustomersCannotBookAnyway() {
        for (var date : List.of(LocalDate.of(2027, 4, 25), LocalDate.of(2028, 4, 26), LocalDate.MIN, LocalDate.MAX)) {
            assertThatExceptionOfType(DayOffOutOfRangeException.class).isThrownBy(() -> addDayOff.on(date));
        }
        assertThat(daysOff).isEmpty();
    }

    private static BookedJob job(long id, BookingStatus status) {
        var start = toronto("2027-05-03T09:00");
        return new BookedJob(
                id, new Booking(DETAILER, WASH, start, RULES.blockFor(start, WASH.length()), SAM, "token", status));
    }

    private final class RecordingEditor implements ScheduleEditor {

        @Override
        public void setHours(long detailerId, Map<DayOfWeek, OpeningHours> hours) {
            throw new UnsupportedOperationException();
        }

        @Override
        public void addDayOff(long detailerId, LocalDate date) {
            daysOff.add(date);
        }

        @Override
        public void removeDayOff(long detailerId, LocalDate date) {
            throw new UnsupportedOperationException();
        }
    }
}
