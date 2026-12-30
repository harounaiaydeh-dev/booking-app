package com.detailbooking.application;

import com.detailbooking.application.port.ScheduleEditor;
import java.time.LocalDate;

public class RemoveDayOff {

    private final long detailerId;
    private final ScheduleEditor schedules;

    public RemoveDayOff(long detailerId, ScheduleEditor schedules) {
        this.detailerId = detailerId;
        this.schedules = schedules;
    }

    public void on(LocalDate date) {
        schedules.removeDayOff(detailerId, date);
    }
}
