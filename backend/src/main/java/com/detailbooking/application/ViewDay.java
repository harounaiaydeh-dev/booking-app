package com.detailbooking.application;

import com.detailbooking.application.port.BookedJob;
import com.detailbooking.application.port.JobsInPeriod;
import com.detailbooking.domain.BookingRules;
import java.time.LocalDate;
import java.util.List;

public class ViewDay {

    private final long detailerId;
    private final JobsInPeriod jobs;
    private final BookingRules rules;

    public ViewDay(long detailerId, JobsInPeriod jobs, BookingRules rules) {
        this.detailerId = detailerId;
        this.jobs = jobs;
        this.rules = rules;
    }

    /** The jobs that start on this date, earliest first, including cancelled ones. */
    public List<BookedJob> on(LocalDate date) {
        return jobs.startingDuring(detailerId, rules.dayOf(date));
    }
}
