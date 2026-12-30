package com.detailbooking.domain;

/** The requested time breaks a booking rule, whoever else has booked. */
public class TimeNotBookableException extends RuntimeException {

    public enum Reason {
        IN_THE_PAST("That time has already passed."),
        NOT_A_START_TIME("That is not one of the available start times.");

        private final String message;

        Reason(String message) {
            this.message = message;
        }
    }

    private final Reason reason;

    public TimeNotBookableException(Reason reason) {
        super(reason.message);
        this.reason = reason;
    }

    public Reason reason() {
        return reason;
    }
}
