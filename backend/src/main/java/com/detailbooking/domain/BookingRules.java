package com.detailbooking.domain;

import com.detailbooking.domain.TimeNotBookableException.Reason;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

/**
 * Decides when a job can start.
 *
 * <p>A job must end by closing time. The drive that follows it may run past closing time.
 */
public record BookingRules(ZoneId zone, Duration startInterval, Duration travelTime, int maxDaysAhead) {

    public BookingRules {
        if (!startInterval.isPositive()) {
            throw new IllegalArgumentException("The time between starts must be positive");
        }
        if (travelTime.isNegative()) {
            throw new IllegalArgumentException("Travel time cannot be negative");
        }
    }

    /** The start times a customer can choose on a date, earliest first. */
    public List<Instant> openStarts(
            LocalDate date, Duration jobLength, WeeklySchedule schedule, Collection<TimeBlock> booked, Instant now) {
        return possibleStarts(date, jobLength, schedule, now).stream()
                .filter(start -> booked.stream().noneMatch(blockFor(start, jobLength)::overlaps))
                .toList();
    }

    /** The first time a customer can choose on any date, if there is one. */
    public Optional<Instant> firstOpenStart(
            Duration jobLength, WeeklySchedule schedule, Collection<TimeBlock> booked, Instant now) {
        return dateOf(now)
                .datesUntil(lastDate(now).plusDays(1))
                .flatMap(date -> openStarts(date, jobLength, schedule, booked, now).stream())
                .findFirst();
    }

    /**
     * Refuses a start time that {@link #openStarts} would never offer. It does not look at other bookings: only the
     * database can answer that safely when two customers book at once.
     */
    public void requireBookable(Instant start, Duration jobLength, WeeklySchedule schedule, Instant now) {
        if (!start.isAfter(now)) {
            throw new TimeNotBookableException(Reason.IN_THE_PAST);
        }
        if (start.isAfter(now.plus(Duration.ofDays(maxDaysAhead + 1L)))
                || !possibleStarts(dateOf(start), jobLength, schedule, now).contains(start)) {
            throw new TimeNotBookableException(Reason.NOT_A_START_TIME);
        }
    }

    /** The time a job takes out of the day: the job itself, then the drive to the next one. */
    public TimeBlock blockFor(Instant start, Duration jobLength) {
        return new TimeBlock(start, start.plus(jobLength).plus(travelTime));
    }

    /** Whether a date is between today and the furthest day that can be booked. */
    public boolean acceptsBookingsOn(LocalDate date, Instant now) {
        return !date.isBefore(dateOf(now)) && !date.isAfter(lastDate(now));
    }

    /** From midnight to midnight, local time. */
    public TimeBlock dayOf(LocalDate date) {
        return new TimeBlock(
                date.atStartOfDay(zone).toInstant(), date.plusDays(1).atStartOfDay(zone).toInstant());
    }

    /** Covers every block that a job starting on this date could need. */
    public TimeBlock windowFor(LocalDate date) {
        var day = dayOf(date);
        return new TimeBlock(day.start(), day.end().plus(travelTime));
    }

    /** Covers every block that any new job could need. */
    public TimeBlock bookableWindow(Instant now) {
        return new TimeBlock(now, windowFor(lastDate(now)).end());
    }

    private List<Instant> possibleStarts(LocalDate date, Duration jobLength, WeeklySchedule schedule, Instant now) {
        var hours = schedule.hoursOn(date);
        if (hours.isEmpty() || !acceptsBookingsOn(date, now)) {
            return List.of();
        }
        // Local opening hours become exact moments here, so they stay right when the clocks change.
        var opening = date.atTime(hours.get().opensAt()).atZone(zone).toInstant();
        var closing = date.atTime(hours.get().closesAt()).atZone(zone).toInstant();

        var starts = new ArrayList<Instant>();
        for (var start = opening; !start.plus(jobLength).isAfter(closing); start = start.plus(startInterval)) {
            if (start.isAfter(now)) {
                starts.add(start);
            }
        }
        return starts;
    }

    private LocalDate lastDate(Instant now) {
        return dateOf(now).plusDays(maxDaysAhead);
    }

    private LocalDate dateOf(Instant moment) {
        return moment.atZone(zone).toLocalDate();
    }
}
