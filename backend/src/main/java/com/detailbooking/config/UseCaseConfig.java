package com.detailbooking.config;

import com.detailbooking.application.BookJob;
import com.detailbooking.application.CancelBooking;
import com.detailbooking.application.FindOpenTimes;
import com.detailbooking.application.ListServices;
import com.detailbooking.application.ViewBooking;
import com.detailbooking.application.port.BookedTimes;
import com.detailbooking.application.port.BookingStore;
import com.detailbooking.application.port.CancelTokens;
import com.detailbooking.application.port.CustomerBookings;
import com.detailbooking.application.port.Schedules;
import com.detailbooking.application.port.ServiceCatalog;
import com.detailbooking.domain.BookingRules;
import java.time.Clock;
import java.time.ZoneId;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/** Connects the use cases to their adapters, so the use cases themselves need no Spring annotations. */
@Configuration
class UseCaseConfig {

    @Bean
    Clock clock() {
        return Clock.systemUTC();
    }

    @Bean
    ZoneId detailerZone(BookingProperties settings) {
        return settings.timeZone();
    }

    @Bean
    BookingRules bookingRules(BookingProperties settings) {
        return new BookingRules(
                settings.timeZone(), settings.startInterval(), settings.travelTime(), settings.maxDaysAhead());
    }

    @Bean
    ListServices listServices(ServiceCatalog catalog) {
        return new ListServices(catalog);
    }

    @Bean
    FindOpenTimes findOpenTimes(
            BookingProperties settings,
            ServiceCatalog catalog,
            Schedules schedules,
            BookedTimes bookedTimes,
            BookingRules rules,
            Clock clock) {
        return new FindOpenTimes(settings.detailerId(), catalog, schedules, bookedTimes, rules, clock);
    }

    @Bean
    BookJob bookJob(
            BookingProperties settings,
            ServiceCatalog catalog,
            Schedules schedules,
            BookingStore store,
            CancelTokens cancelTokens,
            BookingRules rules,
            Clock clock) {
        return new BookJob(settings.detailerId(), catalog, schedules, store, cancelTokens, rules, clock);
    }

    @Bean
    ViewBooking viewBooking(CustomerBookings bookings) {
        return new ViewBooking(bookings);
    }

    @Bean
    CancelBooking cancelBooking(CustomerBookings bookings, Clock clock) {
        return new CancelBooking(bookings, clock);
    }
}
