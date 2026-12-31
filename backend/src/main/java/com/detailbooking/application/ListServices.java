package com.detailbooking.application;

import com.detailbooking.application.port.ListedService;
import com.detailbooking.application.port.ServiceCatalog;
import java.util.List;

public class ListServices {

    private final ServiceCatalog catalog;

    public ListServices(ServiceCatalog catalog) {
        this.catalog = catalog;
    }

    public List<ListedService> all() {
        return catalog.all();
    }
}
