package com.detailbooking.application.port;

import com.detailbooking.domain.DetailingService;

/** A service the way customers see it, with a line about what is included. No booking rule depends on that line. */
public record ListedService(DetailingService service, String description) {}
