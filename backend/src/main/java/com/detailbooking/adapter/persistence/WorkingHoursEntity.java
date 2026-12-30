package com.detailbooking.adapter.persistence;

import com.detailbooking.domain.OpeningHours;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.DayOfWeek;
import java.time.LocalTime;

@Entity
@Table(name = "working_hours")
class WorkingHoursEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private long detailerId;

    @Enumerated(EnumType.STRING)
    private DayOfWeek dayOfWeek;

    private LocalTime opensAt;
    private LocalTime closesAt;

    protected WorkingHoursEntity() {}

    WorkingHoursEntity(long detailerId, DayOfWeek dayOfWeek, OpeningHours hours) {
        this.detailerId = detailerId;
        this.dayOfWeek = dayOfWeek;
        this.opensAt = hours.opensAt();
        this.closesAt = hours.closesAt();
    }

    DayOfWeek dayOfWeek() {
        return dayOfWeek;
    }

    OpeningHours toDomain() {
        return new OpeningHours(opensAt, closesAt);
    }
}
