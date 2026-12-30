package com.detailbooking.application.port;

import java.util.Optional;

/** Finds one of a detailer’s jobs and marks it as completed. */
public interface JobCompletion {

    Optional<BookedJob> find(long detailerId, long jobId);

    /** Returns false when the booking is no longer confirmed, for example because the customer just cancelled it. */
    boolean complete(long jobId);
}
