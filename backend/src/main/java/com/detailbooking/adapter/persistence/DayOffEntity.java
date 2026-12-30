package com.detailbooking.adapter.persistence;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDate;

@Entity
@Table(name = "day_off")
class DayOffEntity {

    @Id
    private Long id;

    private long detailerId;
    private LocalDate date;

    protected DayOffEntity() {}

    LocalDate date() {
        return date;
    }
}
