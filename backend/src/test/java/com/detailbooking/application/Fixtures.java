package com.detailbooking.application;

import com.detailbooking.application.port.ListedService;
import com.detailbooking.application.port.ServiceCatalog;
import com.detailbooking.domain.BookingRules;
import com.detailbooking.domain.Customer;
import com.detailbooking.domain.DetailingService;
import com.detailbooking.domain.OpeningHours;
import com.detailbooking.domain.Price;
import com.detailbooking.domain.WeeklySchedule;
import java.time.Clock;
import java.time.DayOfWeek;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Stream;

/** One detailer who works Mondays from 9:00 to noon, seen from the week before. */
final class Fixtures {

    static final long DETAILER = 1;
    static final ZoneId TORONTO = ZoneId.of("America/Toronto");
    static final LocalDate MONDAY = LocalDate.of(2027, 5, 3);
    static final Clock NOW = Clock.fixed(toronto("2027-04-26T12:00"), TORONTO);

    static final DetailingService WASH =
            new DetailingService(7, "Exterior wash", new Price(8000), Duration.ofHours(1));

    static final Customer SAM =
            new Customer("Sam Lee", "sam@example.com", "416-555-0100", "1 Example Street, Toronto");

    static final WeeklySchedule MONDAYS_NINE_TO_NOON = new WeeklySchedule(
            Map.of(DayOfWeek.MONDAY, new OpeningHours(LocalTime.of(9, 0), LocalTime.NOON)), Set.of());

    static final BookingRules RULES =
            new BookingRules(TORONTO, Duration.ofMinutes(30), Duration.ofMinutes(30), 365);

    private Fixtures() {}

    static ServiceCatalog catalogOf(DetailingService... services) {
        return new ServiceCatalog() {
            @Override
            public List<ListedService> all() {
                return Stream.of(services).map(service -> new ListedService(service, "")).toList();
            }

            @Override
            public Optional<DetailingService> find(long serviceId) {
                return Stream.of(services).filter(service -> service.id() == serviceId).findFirst();
            }
        };
    }

    static Instant toronto(String localTime) {
        return LocalDateTime.parse(localTime).atZone(TORONTO).toInstant();
    }
}
