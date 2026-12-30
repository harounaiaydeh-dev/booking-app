package com.detailbooking.application;

import static com.detailbooking.application.Fixtures.DETAILER;
import static com.detailbooking.application.Fixtures.NOW;
import static com.detailbooking.application.Fixtures.TORONTO;
import static com.detailbooking.application.Fixtures.toronto;
import static org.assertj.core.api.Assertions.assertThat;

import com.detailbooking.domain.TimeBlock;
import java.time.YearMonth;
import java.util.List;
import java.util.concurrent.atomic.AtomicReference;
import org.junit.jupiter.api.Test;

class ViewDashboardTest {

    @Test
    void coversThisMonthAndTheElevenBeforeItUpToNow() {
        var asked = new AtomicReference<TimeBlock>();
        var viewDashboard = new ViewDashboard(DETAILER, (detailerId, window) -> {
            asked.set(window);
            return List.of();
        }, TORONTO, NOW);

        var revenue = viewDashboard.stats().revenue();

        assertThat(asked.get()).isEqualTo(new TimeBlock(toronto("2026-05-01T00:00"), toronto("2027-04-26T12:00")));
        assertThat(revenue).hasSize(12);
        assertThat(revenue.getFirst().month()).isEqualTo(YearMonth.of(2026, 5));
        assertThat(revenue.getLast().month()).isEqualTo(YearMonth.of(2027, 4));
    }
}
