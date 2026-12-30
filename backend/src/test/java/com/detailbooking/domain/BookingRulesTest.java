package com.detailbooking.domain;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;

import java.time.DayOfWeek;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.junit.jupiter.api.Test;

class BookingRulesTest {

    private static final ZoneId TORONTO = ZoneId.of("America/Toronto");
    private static final LocalDate MONDAY = LocalDate.of(2027, 5, 3);
    private static final Instant THE_WEEK_BEFORE = toronto("2027-04-26T12:00");
    private static final Duration ONE_HOUR = Duration.ofHours(1);

    private static final OpeningHours NINE_TO_NOON = new OpeningHours(LocalTime.of(9, 0), LocalTime.of(12, 0));
    private static final WeeklySchedule SCHEDULE =
            new WeeklySchedule(Map.of(DayOfWeek.MONDAY, NINE_TO_NOON, DayOfWeek.SUNDAY, NINE_TO_NOON), Set.of());

    private final BookingRules rules =
            new BookingRules(TORONTO, Duration.ofMinutes(30), Duration.ofMinutes(30), 365);

    @Test
    void offersAStartEveryThirtyMinutesAndTheLastJobEndsAtClosingTime() {
        assertThat(openStarts(MONDAY, ONE_HOUR)).containsExactly(
                toronto("2027-05-03T09:00"),
                toronto("2027-05-03T09:30"),
                toronto("2027-05-03T10:00"),
                toronto("2027-05-03T10:30"),
                toronto("2027-05-03T11:00"));
    }

    @Test
    void offersNothingWhenTheJobIsLongerThanTheDay() {
        assertThat(openStarts(MONDAY, Duration.ofHours(4))).isEmpty();
    }

    @Test
    void offersNothingOnAClosedWeekday() {
        assertThat(openStarts(MONDAY.plusDays(1), ONE_HOUR)).isEmpty();
    }

    @Test
    void offersNothingOnADayOff() {
        var schedule = new WeeklySchedule(Map.of(DayOfWeek.MONDAY, NINE_TO_NOON), Set.of(MONDAY));

        assertThat(rules.openStarts(MONDAY, ONE_HOUR, schedule, List.of(), THE_WEEK_BEFORE)).isEmpty();
    }

    @Test
    void leavesTravelTimeBeforeAndAfterABookedJob() {
        var booked = rules.blockFor(toronto("2027-05-03T10:00"), Duration.ofMinutes(30));

        // Booked 10:00 to 10:30, then travel until 11:00. A job at 9:00 would need until 10:30.
        assertThat(rules.openStarts(MONDAY, ONE_HOUR, SCHEDULE, List.of(booked), THE_WEEK_BEFORE))
                .containsExactly(toronto("2027-05-03T11:00"));
    }

    @Test
    void allowsAJobToStartExactlyWhenThePreviousBlockEnds() {
        var booked = rules.blockFor(toronto("2027-05-03T09:00"), ONE_HOUR);

        assertThat(rules.openStarts(MONDAY, ONE_HOUR, SCHEDULE, List.of(booked), THE_WEEK_BEFORE))
                .startsWith(toronto("2027-05-03T10:30"));
    }

    @Test
    void hidesTimesThatHaveAlreadyStartedToday() {
        assertThat(rules.openStarts(MONDAY, ONE_HOUR, SCHEDULE, List.of(), toronto("2027-05-03T10:30")))
                .containsExactly(toronto("2027-05-03T11:00"));
    }

    @Test
    void offersNothingInThePastOrTooFarAhead() {
        assertThat(openStarts(LocalDate.of(2027, 4, 19), ONE_HOUR)).isEmpty();
        assertThat(openStarts(LocalDate.of(2028, 5, 1), ONE_HOUR)).isEmpty();
        assertThat(openStarts(LocalDate.MIN, ONE_HOUR)).isEmpty();
        assertThat(openStarts(LocalDate.MAX, ONE_HOUR)).isEmpty();
    }

    @Test
    void keepsLocalOpeningHoursOnTheDaysTheClocksChange() {
        var beforeSpring = Instant.parse("2027-03-01T12:00:00Z");
        var beforeAutumn = Instant.parse("2027-11-01T12:00:00Z");

        // 9:00 in Toronto is 13:00 UTC in summer time and 14:00 UTC in winter time.
        assertThat(rules.openStarts(LocalDate.of(2027, 3, 13), ONE_HOUR, everyDay(), List.of(), beforeSpring))
                .startsWith(Instant.parse("2027-03-13T14:00:00Z")).hasSize(5);
        assertThat(rules.openStarts(LocalDate.of(2027, 3, 14), ONE_HOUR, everyDay(), List.of(), beforeSpring))
                .startsWith(Instant.parse("2027-03-14T13:00:00Z")).hasSize(5);
        assertThat(rules.openStarts(LocalDate.of(2027, 11, 6), ONE_HOUR, everyDay(), List.of(), beforeAutumn))
                .startsWith(Instant.parse("2027-11-06T13:00:00Z")).hasSize(5);
        assertThat(rules.openStarts(LocalDate.of(2027, 11, 7), ONE_HOUR, everyDay(), List.of(), beforeAutumn))
                .startsWith(Instant.parse("2027-11-07T14:00:00Z")).hasSize(5);
    }

    @Test
    void acceptsATimeItWouldOffer() {
        assertThatCode(() -> requireBookable("2027-05-03T11:00")).doesNotThrowAnyException();
    }

    @Test
    void refusesATimeInThePast() {
        assertRefused(toronto("2027-04-19T09:00"), TimeNotBookableException.Reason.IN_THE_PAST);
        assertRefused(THE_WEEK_BEFORE, TimeNotBookableException.Reason.IN_THE_PAST);
        assertRefused(Instant.MIN, TimeNotBookableException.Reason.IN_THE_PAST);
    }

    @Test
    void refusesATimeItWouldNotOffer() {
        var notOffered = TimeNotBookableException.Reason.NOT_A_START_TIME;

        assertRefused(toronto("2027-05-03T08:30"), notOffered);
        assertRefused(toronto("2027-05-03T11:30"), notOffered);
        assertRefused(toronto("2027-05-03T09:10"), notOffered);
        assertRefused(toronto("2027-05-04T09:00"), notOffered);
        assertRefused(Instant.MAX, notOffered);
    }

    @Test
    void blocksTheJobPlusTravelTime() {
        assertThat(rules.blockFor(toronto("2027-05-03T09:00"), ONE_HOUR))
                .isEqualTo(new TimeBlock(toronto("2027-05-03T09:00"), toronto("2027-05-03T10:30")));
    }

    private List<Instant> openStarts(LocalDate date, Duration jobLength) {
        return rules.openStarts(date, jobLength, SCHEDULE, List.of(), THE_WEEK_BEFORE);
    }

    private void requireBookable(String localTime) {
        rules.requireBookable(toronto(localTime), ONE_HOUR, SCHEDULE, THE_WEEK_BEFORE);
    }

    private void assertRefused(Instant start, TimeNotBookableException.Reason reason) {
        assertThatExceptionOfType(TimeNotBookableException.class)
                .isThrownBy(() -> rules.requireBookable(start, ONE_HOUR, SCHEDULE, THE_WEEK_BEFORE))
                .satisfies(e -> assertThat(e.reason()).isEqualTo(reason));
    }

    private static WeeklySchedule everyDay() {
        var hours = new EnumMap<DayOfWeek, OpeningHours>(DayOfWeek.class);
        for (var day : DayOfWeek.values()) {
            hours.put(day, NINE_TO_NOON);
        }
        return new WeeklySchedule(hours, Set.of());
    }

    private static Instant toronto(String localTime) {
        return LocalDateTime.parse(localTime).atZone(TORONTO).toInstant();
    }
}
