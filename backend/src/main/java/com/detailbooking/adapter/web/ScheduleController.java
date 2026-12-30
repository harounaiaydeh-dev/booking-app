package com.detailbooking.adapter.web;

import com.detailbooking.application.CompleteJob;
import com.detailbooking.application.ViewDay;
import com.detailbooking.application.port.BookedJob;
import com.detailbooking.domain.BookingStatus;
import com.detailbooking.domain.Customer;
import java.time.Duration;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
class ScheduleController {

    private final ViewDay viewDay;
    private final CompleteJob completeJob;
    private final ZoneId detailerZone;

    ScheduleController(ViewDay viewDay, CompleteJob completeJob, ZoneId detailerZone) {
        this.viewDay = viewDay;
        this.completeJob = completeJob;
        this.detailerZone = detailerZone;
    }

    @GetMapping("/api/admin/schedule")
    List<JobResponse> schedule(@RequestParam LocalDate date) {
        return viewDay.on(date).stream().map(job -> JobResponse.from(job, detailerZone)).toList();
    }

    @PostMapping("/api/admin/bookings/{id}/complete")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void complete(@PathVariable long id) {
        completeJob.complete(id);
    }

    record JobResponse(
            long id,
            String serviceName,
            long priceCents,
            OffsetDateTime startsAt,
            OffsetDateTime endsAt,
            long travelMinutes,
            BookingStatus status,
            Customer customer) {

        static JobResponse from(BookedJob job, ZoneId zone) {
            var booking = job.booking();
            return new JobResponse(
                    job.id(),
                    booking.service().name(),
                    booking.service().price().cents(),
                    booking.startsAt().atZone(zone).toOffsetDateTime(),
                    booking.endsAt().atZone(zone).toOffsetDateTime(),
                    Duration.between(booking.endsAt(), booking.blocked().end()).toMinutes(),
                    booking.status(),
                    booking.customer());
        }
    }
}
