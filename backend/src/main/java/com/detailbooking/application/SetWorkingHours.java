package com.detailbooking.application;

import com.detailbooking.application.port.ScheduleEditor;
import com.detailbooking.domain.OpeningHours;
import java.time.DayOfWeek;
import java.util.Map;

public class SetWorkingHours {

    private final long detailerId;
    private final ScheduleEditor schedules;

    public SetWorkingHours(long detailerId, ScheduleEditor schedules) {
        this.detailerId = detailerId;
        this.schedules = schedules;
    }

    /** Replaces the whole week. A weekday that is left out becomes a closed day. */
    public void set(Map<DayOfWeek, OpeningHours> hours) {
        schedules.setHours(detailerId, hours);
    }
}
