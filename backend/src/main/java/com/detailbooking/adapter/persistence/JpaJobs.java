package com.detailbooking.adapter.persistence;

import static java.util.stream.Collectors.toMap;

import com.detailbooking.application.port.BookedJob;
import com.detailbooking.application.port.JobCompletion;
import com.detailbooking.application.port.JobsInPeriod;
import com.detailbooking.domain.TimeBlock;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/** Bookings as the detailer sees them. */
@Component
class JpaJobs implements JobsInPeriod, JobCompletion {

    private final BookingRepository bookings;
    private final ServiceRepository services;

    JpaJobs(BookingRepository bookings, ServiceRepository services) {
        this.bookings = bookings;
        this.services = services;
    }

    @Override
    public List<BookedJob> startingDuring(long detailerId, TimeBlock period) {
        var serviceNames = services.findAllByOrderByPriceCentsAscNameAsc().stream()
                .collect(toMap(ServiceEntity::id, ServiceEntity::name));
        return bookings.findStartingDuring(detailerId, period.start(), period.end()).stream()
                .map(booking -> toJob(booking, serviceNames.get(booking.serviceId())))
                .toList();
    }

    @Override
    public Optional<BookedJob> find(long detailerId, long jobId) {
        return bookings.findByIdAndDetailerId(jobId, detailerId)
                .map(booking -> toJob(booking, services.findById(booking.serviceId()).orElseThrow().name()));
    }

    @Override
    @Transactional
    public boolean complete(long jobId) {
        return bookings.completeIfConfirmed(jobId) == 1;
    }

    private static BookedJob toJob(BookingEntity booking, String serviceName) {
        return new BookedJob(booking.id(), booking.toDomain(serviceName));
    }
}
