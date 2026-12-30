package com.detailbooking.application;

import com.detailbooking.application.port.ServiceCatalog;
import com.detailbooking.domain.DetailingService;
import java.util.List;

public class ListServices {

    private final ServiceCatalog catalog;

    public ListServices(ServiceCatalog catalog) {
        this.catalog = catalog;
    }

    public List<DetailingService> all() {
        return catalog.all();
    }
}
