package com.detailbooking.adapter.web;

import com.detailbooking.application.ViewDashboard;
import com.detailbooking.domain.BusinessStats;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
class DashboardController {

    private final ViewDashboard viewDashboard;

    DashboardController(ViewDashboard viewDashboard) {
        this.viewDashboard = viewDashboard;
    }

    @GetMapping("/api/admin/stats")
    BusinessStats stats() {
        return viewDashboard.stats();
    }
}
