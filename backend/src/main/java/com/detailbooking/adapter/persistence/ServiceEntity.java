package com.detailbooking.adapter.persistence;

import com.detailbooking.application.port.ListedService;
import com.detailbooking.domain.DetailingService;
import com.detailbooking.domain.Price;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Duration;

@Entity
@Table(name = "service")
class ServiceEntity {

    @Id
    private Long id;

    private String name;
    private long priceCents;
    private int durationMinutes;
    private String description;

    protected ServiceEntity() {}

    long id() {
        return id;
    }

    String name() {
        return name;
    }

    DetailingService toDomain() {
        return new DetailingService(id, name, new Price(priceCents), Duration.ofMinutes(durationMinutes));
    }

    ListedService toListed() {
        return new ListedService(toDomain(), description);
    }
}
