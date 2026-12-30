package com.detailbooking.application;

import com.detailbooking.application.port.JobCompletion;
import com.detailbooking.domain.BookingNotCompletableException;
import com.detailbooking.domain.BookingNotCompletableException.Reason;
import java.time.Clock;

public class CompleteJob {

    private final long detailerId;
    private final JobCompletion jobs;
    private final Clock clock;

    public CompleteJob(long detailerId, JobCompletion jobs, Clock clock) {
        this.detailerId = detailerId;
        this.jobs = jobs;
        this.clock = clock;
    }

    public void complete(long jobId) {
        var job = jobs.find(detailerId, jobId).orElseThrow(JobNotFoundException::new);
        job.booking().completedAt(clock.instant());
        // A started job can no longer be cancelled, so only another click can get here first.
        if (!jobs.complete(jobId)) {
            throw new BookingNotCompletableException(Reason.ALREADY_COMPLETED);
        }
    }
}
