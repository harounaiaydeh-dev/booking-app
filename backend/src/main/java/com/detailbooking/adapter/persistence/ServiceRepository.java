package com.detailbooking.adapter.persistence;

import java.util.List;
import java.util.Optional;
import org.springframework.data.repository.Repository;

interface ServiceRepository extends Repository<ServiceEntity, Long> {

    List<ServiceEntity> findAllByOrderByPriceCentsAscNameAsc();

    Optional<ServiceEntity> findById(long id);
}
