package com.detailbooking.domain;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

/** The usual hours for each weekday, and the dates that are exceptions. */
public record WeeklySchedule(Map<DayOfWeek, OpeningHours> hours, Set<LocalDate> daysOff) {

    public WeeklySchedule {
        hours = Map.copyOf(hours);
        daysOff = Set.copyOf(daysOff);
    }

    /** Empty when the detailer does not work on that date. */
    public Optional<OpeningHours> hoursOn(LocalDate date) {
        return daysOff.contains(date) ? Optional.empty() : Optional.ofNullable(hours.get(date.getDayOfWeek()));
    }
}
