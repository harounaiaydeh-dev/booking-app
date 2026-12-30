package com.detailbooking.application.port;

import com.detailbooking.domain.DetailingService;
import java.util.List;
import java.util.Optional;

/** The services customers can book. */
public interface ServiceCatalog {

    List<DetailingService> all();

    Optional<DetailingService> find(long serviceId);
}
