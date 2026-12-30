package com.detailbooking.adapter.persistence;

import java.time.Instant;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

interface BookingRepository extends JpaRepository<BookingEntity, Long> {

    @Query("""
            select b from BookingEntity b
            where b.detailerId = :detailerId
              and b.status <> BookingStatus.CANCELLED
              and b.startsAt < :end
              and b.blockedUntil > :start
            """)
    List<BookingEntity> findActiveOverlapping(long detailerId, Instant start, Instant end);
}
