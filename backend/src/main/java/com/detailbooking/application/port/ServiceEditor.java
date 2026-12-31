package com.detailbooking.application.port;

import com.detailbooking.domain.Price;
import java.time.Duration;

/** Changes what customers can book. */
public interface ServiceEditor {

    /** Returns false when the service does not exist. */
    boolean change(long serviceId, Price price, Duration length, String description);
}
