package com.detailbooking.application;

public class JobNotFoundException extends RuntimeException {

    public JobNotFoundException() {
        super("This job does not exist.");
    }
}
