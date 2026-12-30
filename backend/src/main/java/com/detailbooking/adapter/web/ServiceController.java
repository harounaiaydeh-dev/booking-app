package com.detailbooking.adapter.web;

import com.detailbooking.application.ListServices;
import com.detailbooking.domain.DetailingService;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
class ServiceController {

    private final ListServices listServices;

    ServiceController(ListServices listServices) {
        this.listServices = listServices;
    }

    @GetMapping("/api/services")
    List<ServiceResponse> services() {
        return listServices.all().stream().map(ServiceResponse::from).toList();
    }

    record ServiceResponse(long id, String name, long priceCents, long durationMinutes) {

        static ServiceResponse from(DetailingService service) {
            return new ServiceResponse(
                    service.id(), service.name(), service.price().cents(), service.length().toMinutes());
        }
    }
}
