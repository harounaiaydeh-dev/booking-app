package com.detailbooking.config;

import com.detailbooking.application.AddDayOff;
import com.detailbooking.application.BookJob;
import com.detailbooking.application.CancelBooking;
import com.detailbooking.application.ChangeService;
import com.detailbooking.application.CompleteJob;
import com.detailbooking.application.FindOpenTimes;
import com.detailbooking.application.ListServices;
import com.detailbooking.application.RemoveDayOff;
import com.detailbooking.application.SetWorkingHours;
import com.detailbooking.application.ViewBooking;
import com.detailbooking.application.ViewDashboard;
import com.detailbooking.application.ViewDay;
import com.detailbooking.application.ViewWorkingHours;
import com.detailbooking.application.port.BookedTimes;
import com.detailbooking.application.port.BookingStore;
import com.detailbooking.application.port.CancelTokens;
import com.detailbooking.application.port.CustomerBookings;
import com.detailbooking.application.port.JobCompletion;
import com.detailbooking.application.port.JobsInPeriod;
import com.detailbooking.application.port.ScheduleEditor;
import com.detailbooking.application.port.Schedules;
import com.detailbooking.application.port.ServiceCatalog;
import com.detailbooking.application.port.ServiceEditor;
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

    @Bean
    ViewDay viewDay(BookingProperties settings, JobsInPeriod jobs, BookingRules rules) {
        return new ViewDay(settings.detailerId(), jobs, rules);
    }

    @Bean
    CompleteJob completeJob(BookingProperties settings, JobCompletion jobs, Clock clock) {
        return new CompleteJob(settings.detailerId(), jobs, clock);
    }

    @Bean
    ChangeService changeService(ServiceEditor services) {
        return new ChangeService(services);
    }

    @Bean
    ViewWorkingHours viewWorkingHours(BookingProperties settings, Schedules schedules) {
        return new ViewWorkingHours(settings.detailerId(), schedules);
    }

    @Bean
    SetWorkingHours setWorkingHours(BookingProperties settings, ScheduleEditor schedules) {
        return new SetWorkingHours(settings.detailerId(), schedules);
    }

    @Bean
    AddDayOff addDayOff(
            BookingProperties settings,
            ScheduleEditor schedules,
            JobsInPeriod jobs,
            BookingRules rules,
            Clock clock) {
        return new AddDayOff(settings.detailerId(), schedules, jobs, rules, clock);
    }

    @Bean
    RemoveDayOff removeDayOff(BookingProperties settings, ScheduleEditor schedules) {
        return new RemoveDayOff(settings.detailerId(), schedules);
    }

    @Bean
    ViewDashboard viewDashboard(BookingProperties settings, JobsInPeriod jobs, Clock clock) {
        return new ViewDashboard(settings.detailerId(), jobs, settings.timeZone(), clock);
    }
}
