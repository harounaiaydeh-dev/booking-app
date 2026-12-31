package com.detailbooking.adapter.web;

import com.detailbooking.application.FindOpenTimes;
import java.time.Instant;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
class AvailabilityController {

    private final FindOpenTimes findOpenTimes;
    private final ZoneId detailerZone;

    AvailabilityController(FindOpenTimes findOpenTimes, ZoneId detailerZone) {
        this.findOpenTimes = findOpenTimes;
        this.detailerZone = detailerZone;
    }

    @GetMapping("/api/availability")
    AvailabilityResponse availability(@RequestParam long serviceId, @RequestParam LocalDate date) {
        var startTimes = findOpenTimes.on(date, serviceId).stream().map(this::local).toList();
        return new AvailabilityResponse(date, startTimes);
    }

    @GetMapping("/api/availability/next")
    NextOpenTimeResponse next(@RequestParam long serviceId) {
        return new NextOpenTimeResponse(findOpenTimes.next(serviceId).map(this::local).orElse(null));
    }

    private OffsetDateTime local(Instant start) {
        return start.atZone(detailerZone).toOffsetDateTime();
    }

    record AvailabilityResponse(LocalDate date, List<OffsetDateTime> startTimes) {}

    /** The start time is null when nothing is open. */
    record NextOpenTimeResponse(OffsetDateTime startsAt) {}
}
