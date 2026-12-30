package com.detailbooking.application;

public class ServiceNotFoundException extends RuntimeException {

    public ServiceNotFoundException(long serviceId) {
        super("There is no service with the number " + serviceId + ".");
    }
}
