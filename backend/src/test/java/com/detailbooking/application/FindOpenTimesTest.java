package com.detailbooking.application;

import static com.detailbooking.application.Fixtures.DETAILER;
import static com.detailbooking.application.Fixtures.MONDAY;
import static com.detailbooking.application.Fixtures.MONDAYS_NINE_TO_NOON;
import static com.detailbooking.application.Fixtures.NOW;
import static com.detailbooking.application.Fixtures.RULES;
import static com.detailbooking.application.Fixtures.WASH;
import static com.detailbooking.application.Fixtures.toronto;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;

import com.detailbooking.domain.TimeBlock;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;

class FindOpenTimesTest {

    private final List<TimeBlock> booked = new ArrayList<>();

    private final FindOpenTimes findOpenTimes = new FindOpenTimes(
            DETAILER, Fixtures.catalogOf(WASH), detailerId -> MONDAYS_NINE_TO_NOON,
            (detailerId, window) -> booked.stream().filter(window::overlaps).toList(), RULES, NOW);

    @Test
    void leavesOutTimesThatAreBooked() {
        booked.add(RULES.blockFor(toronto("2027-05-03T09:00"), WASH.length()));

        assertThat(findOpenTimes.on(MONDAY, WASH.id()))
                .containsExactly(toronto("2027-05-03T10:30"), toronto("2027-05-03T11:00"));
    }

    @Test
    void refusesAnUnknownService() {
        assertThatExceptionOfType(ServiceNotFoundException.class)
                .isThrownBy(() -> findOpenTimes.on(MONDAY, 99));
    }

    @Test
    void hasNoTimesForADateThatCannotBeBooked() {
        assertThat(findOpenTimes.on(LocalDate.MIN, WASH.id())).isEmpty();
        assertThat(findOpenTimes.on(LocalDate.MAX, WASH.id())).isEmpty();
    }
}
