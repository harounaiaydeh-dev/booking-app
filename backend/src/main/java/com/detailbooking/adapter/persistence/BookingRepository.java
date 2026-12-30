package com.detailbooking.adapter.persistence;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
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

    Optional<BookingEntity> findByCancelToken(String cancelToken);

    /** Checks and changes the status in one statement, so only one of two simultaneous requests can succeed. */
    @Modifying
    @Query("""
            update BookingEntity b set b.status = BookingStatus.CANCELLED
            where b.cancelToken = :cancelToken and b.status = BookingStatus.CONFIRMED
            """)
    int cancelIfConfirmed(String cancelToken);
}
