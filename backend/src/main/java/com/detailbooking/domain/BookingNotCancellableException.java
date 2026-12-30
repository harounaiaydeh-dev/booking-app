package com.detailbooking.domain;

/** It is too late to cancel this booking. */
public class BookingNotCancellableException extends RuntimeException {

    public enum Reason {
        ALREADY_CANCELLED("This booking is already cancelled."),
        ALREADY_STARTED("This job has already started, so it can no longer be cancelled.");

        private final String message;

        Reason(String message) {
            this.message = message;
        }
    }

    private final Reason reason;

    public BookingNotCancellableException(Reason reason) {
        super(reason.message);
        this.reason = reason;
    }

    public Reason reason() {
        return reason;
    }
}
