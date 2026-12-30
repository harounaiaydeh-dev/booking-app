package com.detailbooking.application.port;

import com.detailbooking.domain.OpeningHours;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.Map;

/** Changes when a detailer works. */
public interface ScheduleEditor {

    /** Replaces the whole week. A weekday that is not in the map becomes a closed day. */
    void setHours(long detailerId, Map<DayOfWeek, OpeningHours> hours);

    void addDayOff(long detailerId, LocalDate date);

    void removeDayOff(long detailerId, LocalDate date);
}
