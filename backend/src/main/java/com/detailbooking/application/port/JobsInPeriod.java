package com.detailbooking.application.port;

import com.detailbooking.domain.TimeBlock;
import java.util.List;

/** A detailer’s jobs, including cancelled ones. */
public interface JobsInPeriod {

    /** The jobs that start during the period, earliest first. */
    List<BookedJob> startingDuring(long detailerId, TimeBlock period);
}
