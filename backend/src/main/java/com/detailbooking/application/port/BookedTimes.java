package com.detailbooking.application.port;

import com.detailbooking.domain.TimeBlock;
import java.util.List;

/** The parts of a detailer’s day that are already taken. */
public interface BookedTimes {

    List<TimeBlock> overlapping(long detailerId, TimeBlock window);
}
