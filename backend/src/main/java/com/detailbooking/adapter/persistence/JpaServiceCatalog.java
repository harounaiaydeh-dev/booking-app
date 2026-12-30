package com.detailbooking.adapter.persistence;

import com.detailbooking.application.port.ServiceCatalog;
import com.detailbooking.domain.DetailingService;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Component;

@Component
class JpaServiceCatalog implements ServiceCatalog {

    private final ServiceRepository services;

    JpaServiceCatalog(ServiceRepository services) {
        this.services = services;
    }

    @Override
    public List<DetailingService> all() {
        return services.findAllByOrderByPriceCentsAscNameAsc().stream().map(ServiceEntity::toDomain).toList();
    }

    @Override
    public Optional<DetailingService> find(long serviceId) {
        return services.findById(serviceId).map(ServiceEntity::toDomain);
    }
}
