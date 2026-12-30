package com.detailbooking.domain;

/** This job cannot be marked as completed. */
public class BookingNotCompletableException extends RuntimeException {

    public enum Reason {
        CANCELLED("This job was cancelled, so it cannot be completed."),
        ALREADY_COMPLETED("This job is already completed."),
        NOT_STARTED("This job has not started yet.");

        private final String message;

        Reason(String message) {
            this.message = message;
        }
    }

    private final Reason reason;

    public BookingNotCompletableException(Reason reason) {
        super(reason.message);
        this.reason = reason;
    }

    public Reason reason() {
        return reason;
    }
}
