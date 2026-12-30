package com.detailbooking.adapter.persistence;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "detailer")
class DetailerEntity {

    @Id
    private Long id;

    private String name;

    protected DetailerEntity() {}
}
