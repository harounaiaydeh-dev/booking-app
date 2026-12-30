package com.detailbooking.domain;

import java.time.Instant;

/** A stretch of time that includes its start but not its end, so back-to-back blocks do not overlap. */
public record TimeBlock(Instant start, Instant end) {

    public TimeBlock {
        if (!end.isAfter(start)) {
            throw new IllegalArgumentException("A time block must end after it starts");
        }
    }

    public boolean overlaps(TimeBlock other) {
        return start.isBefore(other.end) && other.start.isBefore(end);
    }
}
