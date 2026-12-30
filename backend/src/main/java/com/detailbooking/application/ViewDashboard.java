package com.detailbooking.application;

import com.detailbooking.application.port.BookedJob;
import com.detailbooking.application.port.JobsInPeriod;
import com.detailbooking.domain.BusinessStats;
import com.detailbooking.domain.TimeBlock;
import java.time.Clock;
import java.time.YearMonth;
import java.time.ZoneId;

public class ViewDashboard {

    private static final int MONTHS = 12;

    private final long detailerId;
    private final JobsInPeriod jobs;
    private final ZoneId zone;
    private final Clock clock;

    public ViewDashboard(long detailerId, JobsInPeriod jobs, ZoneId zone, Clock clock) {
        this.detailerId = detailerId;
        this.jobs = jobs;
        this.zone = zone;
        this.clock = clock;
    }

    /** Covers this month and the eleven before it. Jobs that have not started yet are left out. */
    public BusinessStats stats() {
        var now = clock.instant();
        var thisMonth = YearMonth.from(now.atZone(zone));
        var firstMonth = thisMonth.minusMonths(MONTHS - 1L);
        var period = new TimeBlock(firstMonth.atDay(1).atStartOfDay(zone).toInstant(), now);
        var bookings = jobs.startingDuring(detailerId, period).stream().map(BookedJob::booking).toList();
        return BusinessStats.of(bookings, firstMonth, thisMonth, zone);
    }
}
