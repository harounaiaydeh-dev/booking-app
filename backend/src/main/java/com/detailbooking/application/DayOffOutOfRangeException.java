package com.detailbooking.application;

/** Customers cannot book that date, so a day off would change nothing. */
public class DayOffOutOfRangeException extends RuntimeException {

    public DayOffOutOfRangeException() {
        super("Choose a date from today up to the last day customers can book.");
    }
}
