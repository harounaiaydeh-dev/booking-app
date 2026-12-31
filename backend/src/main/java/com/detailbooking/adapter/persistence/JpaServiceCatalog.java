package com.detailbooking.adapter.persistence;

import com.detailbooking.application.port.ListedService;
import com.detailbooking.application.port.ServiceCatalog;
import com.detailbooking.application.port.ServiceEditor;
import com.detailbooking.domain.DetailingService;
import com.detailbooking.domain.Price;
import java.time.Duration;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
class JpaServiceCatalog implements ServiceCatalog, ServiceEditor {

    private final ServiceRepository services;

    JpaServiceCatalog(ServiceRepository services) {
        this.services = services;
    }

    @Override
    public List<ListedService> all() {
        return services.findAllByOrderByPriceCentsAscNameAsc().stream().map(ServiceEntity::toListed).toList();
    }

    @Override
    public Optional<DetailingService> find(long serviceId) {
        return services.findById(serviceId).map(ServiceEntity::toDomain);
    }

    @Override
    @Transactional
    public boolean change(long serviceId, Price price, Duration length, String description) {
        return services.change(serviceId, price.cents(), Math.toIntExact(length.toMinutes()), description) == 1;
    }
}
