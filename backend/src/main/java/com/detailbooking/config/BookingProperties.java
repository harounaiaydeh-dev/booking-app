package com.detailbooking.config;

import java.time.Duration;
import java.time.ZoneId;
import org.springframework.boot.context.properties.ConfigurationProperties;

/** The “booking” settings in application.yml. */
@ConfigurationProperties("booking")
record BookingProperties(
        long detailerId, ZoneId timeZone, Duration startInterval, Duration travelTime, int maxDaysAhead) {}
