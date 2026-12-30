package com.detailbooking.application.port;

import com.detailbooking.domain.WeeklySchedule;

/** When each detailer works. */
public interface Schedules {

    WeeklySchedule forDetailer(long detailerId);
}
