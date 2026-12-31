package com.detailbooking.adapter.persistence;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;

interface ServiceRepository extends Repository<ServiceEntity, Long> {

    List<ServiceEntity> findAllByOrderByPriceCentsAscNameAsc();

    Optional<ServiceEntity> findById(long id);

    @Modifying
    @Query("""
            update ServiceEntity s set
                s.priceCents = :priceCents,
                s.durationMinutes = :durationMinutes,
                s.description = :description
            where s.id = :id
            """)
    int change(long id, long priceCents, int durationMinutes, String description);
}
