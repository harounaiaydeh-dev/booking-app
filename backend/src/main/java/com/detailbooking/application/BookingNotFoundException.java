package com.detailbooking.application;

public class BookingNotFoundException extends RuntimeException {

    public BookingNotFoundException() {
        super("This booking link is not valid.");
    }
}
