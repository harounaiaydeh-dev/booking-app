package com.detailbooking.adapter.web;

import com.detailbooking.application.ChangeService;
import com.detailbooking.domain.Price;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.time.Duration;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
class ServiceSettingsController {

    private static final int MINUTES_IN_A_DAY = 24 * 60;

    private final ChangeService changeService;

    ServiceSettingsController(ChangeService changeService) {
        this.changeService = changeService;
    }

    @PutMapping("/api/admin/services/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void change(@PathVariable long id, @Valid @RequestBody ServiceRequest request) {
        changeService.change(
                id,
                new Price(request.priceCents()),
                Duration.ofMinutes(request.durationMinutes()),
                request.description().strip());
    }

    /** The highest price is $100,000, which catches a slip of the finger. */
    record ServiceRequest(
            @NotNull @Positive @Max(10_000_000) Long priceCents,
            @NotNull @Positive @Max(MINUTES_IN_A_DAY) Integer durationMinutes,
            @NotNull @Size(max = 150) @OneLine String description) {}
}
