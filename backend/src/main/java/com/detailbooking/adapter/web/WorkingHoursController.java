package com.detailbooking.adapter.web;

import static java.util.stream.Collectors.toMap;

import com.detailbooking.application.AddDayOff;
import com.detailbooking.application.RemoveDayOff;
import com.detailbooking.application.SetWorkingHours;
import com.detailbooking.application.ViewWorkingHours;
import com.detailbooking.domain.OpeningHours;
import com.detailbooking.domain.WeeklySchedule;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
class WorkingHoursController {

    private final ViewWorkingHours viewWorkingHours;
    private final SetWorkingHours setWorkingHours;
    private final AddDayOff addDayOff;
    private final RemoveDayOff removeDayOff;

    WorkingHoursController(
            ViewWorkingHours viewWorkingHours,
            SetWorkingHours setWorkingHours,
            AddDayOff addDayOff,
            RemoveDayOff removeDayOff) {
        this.viewWorkingHours = viewWorkingHours;
        this.setWorkingHours = setWorkingHours;
        this.addDayOff = addDayOff;
        this.removeDayOff = removeDayOff;
    }

    @GetMapping("/api/admin/hours")
    ScheduleResponse hours() {
        return ScheduleResponse.from(viewWorkingHours.schedule());
    }

    /** Replaces the whole week. A weekday that is left out becomes a closed day. */
    @PutMapping("/api/admin/hours")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void setHours(@RequestBody Map<DayOfWeek, @NotNull @Valid HoursRequest> week) {
        setWorkingHours.set(week.entrySet().stream()
                .collect(toMap(Map.Entry::getKey, day -> day.getValue().toDomain())));
    }

    @PutMapping("/api/admin/days-off/{date}")
    DayOffResponse addDayOff(@PathVariable LocalDate date) {
        return new DayOffResponse(addDayOff.on(date));
    }

    @DeleteMapping("/api/admin/days-off/{date}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void removeDayOff(@PathVariable LocalDate date) {
        removeDayOff.on(date);
    }

    @ClosesAfterOpening
    record HoursRequest(@NotNull LocalTime opensAt, @NotNull LocalTime closesAt) {

        OpeningHours toDomain() {
            return new OpeningHours(opensAt, closesAt);
        }
    }

    record ScheduleResponse(Map<DayOfWeek, OpeningHours> hours, List<LocalDate> daysOff) {

        static ScheduleResponse from(WeeklySchedule schedule) {
            return new ScheduleResponse(schedule.hours(), schedule.daysOff().stream().sorted().toList());
        }
    }

    record DayOffResponse(long jobsStillBooked) {}
}
