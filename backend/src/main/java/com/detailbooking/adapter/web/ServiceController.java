package com.detailbooking.adapter.web;

import com.detailbooking.application.ListServices;
import com.detailbooking.application.port.ListedService;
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

    record ServiceResponse(long id, String name, String description, long priceCents, long durationMinutes) {

        static ServiceResponse from(ListedService listed) {
            var service = listed.service();
            return new ServiceResponse(
                    service.id(),
                    service.name(),
                    listed.description(),
                    service.price().cents(),
                    service.length().toMinutes());
        }
    }
}
