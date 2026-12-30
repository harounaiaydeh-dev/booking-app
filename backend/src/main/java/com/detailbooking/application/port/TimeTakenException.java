package com.detailbooking.application.port;

/** Someone else booked the time first. */
public class TimeTakenException extends RuntimeException {

    public TimeTakenException() {
        super("That time has just been taken. Please choose another.");
    }
}
