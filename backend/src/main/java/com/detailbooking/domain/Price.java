package com.detailbooking.domain;

/** An amount in whole cents, so totals never pick up rounding errors. */
public record Price(long cents) {

    public Price {
        if (cents <= 0) {
            throw new IllegalArgumentException("A price must be positive");
        }
    }
}
