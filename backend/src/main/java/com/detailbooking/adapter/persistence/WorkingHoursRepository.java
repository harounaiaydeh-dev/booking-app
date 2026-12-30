package com.detailbooking.adapter.persistence;

import java.util.List;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;

interface WorkingHoursRepository extends Repository<WorkingHoursEntity, Long> {

    List<WorkingHoursEntity> findByDetailerId(long detailerId);

    void saveAll(Iterable<WorkingHoursEntity> workingHours);

    @Modifying
    @Query("delete from WorkingHoursEntity w where w.detailerId = :detailerId")
    void deleteByDetailerId(long detailerId);
}
