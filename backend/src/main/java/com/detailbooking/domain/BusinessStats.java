package com.detailbooking.domain;

import static java.util.stream.Collectors.counting;
import static java.util.stream.Collectors.groupingBy;
import static java.util.stream.Collectors.summingLong;

import java.time.YearMonth;
import java.time.ZoneId;
import java.util.Collection;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.stream.Stream;

/**
 * How the business is doing over a number of months.
 *
 * <p>Revenue, services and customers count completed jobs only. A repeat customer has more than one completed job, and
 * is recognised by email address.
 */
public record BusinessStats(
        List<MonthRevenue> revenue,
        List<ServiceCount> popularServices,
        long customers,
        long repeatCustomers,
        long bookings,
        long cancelledBookings) {

    public record MonthRevenue(YearMonth month, long cents) {}

    public record ServiceCount(String name, long jobs) {}

    /** Every month from the first to the last appears in the revenue, even without any jobs. */
    public static BusinessStats of(Collection<Booking> bookings, YearMonth first, YearMonth last, ZoneId zone) {
        var completed = bookings.stream().filter(booking -> booking.status() == BookingStatus.COMPLETED).toList();
        var jobsPerCustomer = completed.stream()
                .collect(groupingBy(booking -> booking.customer().email().toLowerCase(Locale.ROOT), counting()));

        return new BusinessStats(
                revenueByMonth(completed, first, last, zone),
                servicesByPopularity(completed),
                jobsPerCustomer.size(),
                jobsPerCustomer.values().stream().filter(jobs -> jobs > 1).count(),
                bookings.size(),
                bookings.stream().filter(booking -> booking.status() == BookingStatus.CANCELLED).count());
    }

    private static List<MonthRevenue> revenueByMonth(
            List<Booking> completed, YearMonth first, YearMonth last, ZoneId zone) {
        var centsPerMonth = completed.stream().collect(groupingBy(
                booking -> YearMonth.from(booking.startsAt().atZone(zone)),
                summingLong(booking -> booking.service().price().cents())));
        return Stream.iterate(first, month -> !month.isAfter(last), month -> month.plusMonths(1))
                .map(month -> new MonthRevenue(month, centsPerMonth.getOrDefault(month, 0L)))
                .toList();
    }

    private static List<ServiceCount> servicesByPopularity(List<Booking> completed) {
        return completed.stream()
                .collect(groupingBy(booking -> booking.service().name(), counting()))
                .entrySet().stream()
                .map(entry -> new ServiceCount(entry.getKey(), entry.getValue()))
                .sorted(Comparator.comparingLong(ServiceCount::jobs).reversed().thenComparing(ServiceCount::name))
                .toList();
    }
}
