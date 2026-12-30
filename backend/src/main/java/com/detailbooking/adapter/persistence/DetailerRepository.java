package com.detailbooking.adapter.persistence;

import jakarta.persistence.LockModeType;
import java.util.Optional;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.repository.Repository;

interface DetailerRepository extends Repository<DetailerEntity, Long> {

    /** Holds the detailer’s row until the transaction ends, so other bookings for them wait their turn. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<DetailerEntity> findLockedById(long id);
}
