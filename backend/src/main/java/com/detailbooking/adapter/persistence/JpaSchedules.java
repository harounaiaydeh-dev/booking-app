package com.detailbooking.adapter.persistence;

import static java.util.stream.Collectors.toMap;
import static java.util.stream.Collectors.toSet;

import com.detailbooking.application.port.Schedules;
import com.detailbooking.domain.WeeklySchedule;
import org.springframework.stereotype.Component;

@Component
class JpaSchedules implements Schedules {

    private final WorkingHoursRepository workingHours;
    private final DayOffRepository daysOff;

    JpaSchedules(WorkingHoursRepository workingHours, DayOffRepository daysOff) {
        this.workingHours = workingHours;
        this.daysOff = daysOff;
    }

    @Override
    public WeeklySchedule forDetailer(long detailerId) {
        return new WeeklySchedule(
                workingHours.findByDetailerId(detailerId).stream()
                        .collect(toMap(WorkingHoursEntity::dayOfWeek, WorkingHoursEntity::toDomain)),
                daysOff.findByDetailerId(detailerId).stream().map(DayOffEntity::date).collect(toSet()));
    }
}
