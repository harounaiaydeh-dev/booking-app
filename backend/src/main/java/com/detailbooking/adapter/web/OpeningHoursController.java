package com.detailbooking.adapter.web;

import com.detailbooking.application.ViewWorkingHours;
import com.detailbooking.domain.OpeningHours;
import java.time.DayOfWeek;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/** The usual week, for customers. Days off stay private: customers only see that they have no open times. */
@RestController
class OpeningHoursController {

    private final ViewWorkingHours viewWorkingHours;

    OpeningHoursController(ViewWorkingHours viewWorkingHours) {
        this.viewWorkingHours = viewWorkingHours;
    }

    @GetMapping("/api/hours")
    Map<DayOfWeek, OpeningHours> hours() {
        return viewWorkingHours.schedule().hours();
    }
}
