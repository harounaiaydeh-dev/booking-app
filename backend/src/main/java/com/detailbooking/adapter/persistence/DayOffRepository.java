package com.detailbooking.adapter.persistence;

import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;

interface DayOffRepository extends Repository<DayOffEntity, Long> {

    List<DayOffEntity> findByDetailerId(long detailerId);

    @Modifying
    @Query(value = """
            insert into day_off (detailer_id, date) values (:detailerId, :date)
            on conflict do nothing
            """, nativeQuery = true)
    void add(long detailerId, LocalDate date);

    @Modifying
    @Query("delete from DayOffEntity d where d.detailerId = :detailerId and d.date = :date")
    void remove(long detailerId, LocalDate date);
}
