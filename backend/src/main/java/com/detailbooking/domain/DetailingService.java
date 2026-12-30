package com.detailbooking.domain;

import java.time.Duration;

/** Something the detailer offers, such as an exterior wash. */
public record DetailingService(long id, String name, Price price, Duration length) {

    public DetailingService {
        if (!length.isPositive()) {
            throw new IllegalArgumentException("A service must take some time");
        }
    }
}
