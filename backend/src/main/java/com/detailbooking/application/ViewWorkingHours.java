package com.detailbooking.application;

import com.detailbooking.application.port.Schedules;
import com.detailbooking.domain.WeeklySchedule;

public class ViewWorkingHours {

    private final long detailerId;
    private final Schedules schedules;

    public ViewWorkingHours(long detailerId, Schedules schedules) {
        this.detailerId = detailerId;
        this.schedules = schedules;
    }

    public WeeklySchedule schedule() {
        return schedules.forDetailer(detailerId);
    }
}
