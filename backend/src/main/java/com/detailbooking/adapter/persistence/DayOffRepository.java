package com.detailbooking.adapter.persistence;

import java.util.List;
import org.springframework.data.repository.Repository;

interface DayOffRepository extends Repository<DayOffEntity, Long> {

    List<DayOffEntity> findByDetailerId(long detailerId);
}
