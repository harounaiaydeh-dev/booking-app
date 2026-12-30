package com.detailbooking;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;

/** Stops the clock at noon in Toronto on Monday 26 April 2027. */
@TestConfiguration(proxyBeanMethods = false)
public class FixedClock {

    @Bean
    @Primary
    Clock fixedClock() {
        return Clock.fixed(Instant.parse("2027-04-26T16:00:00Z"), ZoneOffset.UTC);
    }
}
