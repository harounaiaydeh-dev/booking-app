package com.detailbooking.application;

import com.detailbooking.application.port.ServiceEditor;
import com.detailbooking.domain.Price;
import java.time.Duration;

public class ChangeService {

    private final ServiceEditor services;

    public ChangeService(ServiceEditor services) {
        this.services = services;
    }

    /** Applies to new bookings. Existing ones keep the price and length the customer agreed to. */
    public void change(long serviceId, Price price, Duration length, String description) {
        if (!services.change(serviceId, price, length, description)) {
            throw new ServiceNotFoundException(serviceId);
        }
    }
}
