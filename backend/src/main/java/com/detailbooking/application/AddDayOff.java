package com.detailbooking.application;

import com.detailbooking.application.port.JobsInPeriod;
import com.detailbooking.application.port.ScheduleEditor;
import com.detailbooking.domain.BookingRules;
import com.detailbooking.domain.BookingStatus;
import java.time.Clock;
import java.time.LocalDate;

public class AddDayOff {

    private final long detailerId;
    private final ScheduleEditor schedules;
    private final JobsInPeriod jobs;
    private final BookingRules rules;
    private final Clock clock;

    public AddDayOff(
            long detailerId, ScheduleEditor schedules, JobsInPeriod jobs, BookingRules rules, Clock clock) {
        this.detailerId = detailerId;
        this.schedules = schedules;
        this.jobs = jobs;
        this.rules = rules;
        this.clock = clock;
    }

    /**
     * Stops new bookings on this date. Jobs that are already booked stay.
     *
     * @return how many jobs are still booked that day, so the detailer can call those customers
     */
    public long on(LocalDate date) {
        if (!rules.acceptsBookingsOn(date, clock.instant())) {
            throw new DayOffOutOfRangeException();
        }
        schedules.addDayOff(detailerId, date);
        return jobs.startingDuring(detailerId, rules.dayOf(date)).stream()
                .filter(job -> job.booking().status() == BookingStatus.CONFIRMED)
                .count();
    }
}
