package com.detailbooking.adapter.persistence;

import java.util.List;
import org.springframework.data.repository.Repository;

interface WorkingHoursRepository extends Repository<WorkingHoursEntity, Long> {

    List<WorkingHoursEntity> findByDetailerId(long detailerId);
}
