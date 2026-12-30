package com.detailbooking.adapter.persistence;

import static java.util.stream.Collectors.toMap;
import static java.util.stream.Collectors.toSet;

import com.detailbooking.application.port.ScheduleEditor;
import com.detailbooking.application.port.Schedules;
import com.detailbooking.domain.OpeningHours;
import com.detailbooking.domain.WeeklySchedule;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.Map;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
class JpaSchedules implements Schedules, ScheduleEditor {

    private final WorkingHoursRepository workingHours;
    private final DayOffRepository daysOff;
    private final DetailerRepository detailers;

    JpaSchedules(WorkingHoursRepository workingHours, DayOffRepository daysOff, DetailerRepository detailers) {
        this.workingHours = workingHours;
        this.daysOff = daysOff;
        this.detailers = detailers;
    }

    @Override
    public WeeklySchedule forDetailer(long detailerId) {
        return new WeeklySchedule(
                workingHours.findByDetailerId(detailerId).stream()
                        .collect(toMap(WorkingHoursEntity::dayOfWeek, WorkingHoursEntity::toDomain)),
                daysOff.findByDetailerId(detailerId).stream().map(DayOffEntity::date).collect(toSet()));
    }

    @Override
    @Transactional
    public void setHours(long detailerId, Map<DayOfWeek, OpeningHours> hours) {
        // Two saves at once would mix two different weeks, so the second one waits for the first.
        detailers.findLockedById(detailerId).orElseThrow();
        workingHours.deleteByDetailerId(detailerId);
        workingHours.saveAll(hours.entrySet().stream()
                .map(day -> new WorkingHoursEntity(detailerId, day.getKey(), day.getValue()))
                .toList());
    }

    @Override
    @Transactional
    public void addDayOff(long detailerId, LocalDate date) {
        daysOff.add(detailerId, date);
    }

    @Override
    @Transactional
    public void removeDayOff(long detailerId, LocalDate date) {
        daysOff.remove(detailerId, date);
    }
}
