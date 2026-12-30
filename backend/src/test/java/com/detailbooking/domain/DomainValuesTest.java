package com.detailbooking.domain;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatIllegalArgumentException;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalTime;
import org.junit.jupiter.api.Test;

/** A value that breaks a rule cannot be created at all. */
class DomainValuesTest {

    private static final Instant NINE = Instant.parse("2027-05-03T13:00:00Z");
    private static final Instant TEN = NINE.plus(Duration.ofHours(1));
    private static final Instant ELEVEN = NINE.plus(Duration.ofHours(2));

    @Test
    void aPriceIsPositive() {
        assertThatIllegalArgumentException().isThrownBy(() -> new Price(0));
        assertThatIllegalArgumentException().isThrownBy(() -> new Price(-1));
    }

    @Test
    void aServiceTakesTime() {
        assertThatIllegalArgumentException()
                .isThrownBy(() -> new DetailingService(1, "Exterior wash", new Price(8000), Duration.ZERO));
    }

    @Test
    void aDayClosesAfterItOpens() {
        var nine = LocalTime.of(9, 0);

        assertThatIllegalArgumentException().isThrownBy(() -> new OpeningHours(nine, nine));
        assertThatIllegalArgumentException().isThrownBy(() -> new OpeningHours(nine, LocalTime.of(8, 0)));
    }

    @Test
    void aCustomerNeedsEveryContactDetail() {
        assertThatIllegalArgumentException()
                .isThrownBy(() -> new Customer("Sam Lee", "sam@example.com", "416-555-0100", " "));
    }

    @Test
    void aBlockEndsAfterItStarts() {
        assertThatIllegalArgumentException().isThrownBy(() -> new TimeBlock(NINE, NINE));
    }

    @Test
    void blocksThatOnlyTouchDoNotOverlap() {
        assertThat(new TimeBlock(NINE, TEN).overlaps(new TimeBlock(TEN, ELEVEN))).isFalse();
        assertThat(new TimeBlock(TEN, ELEVEN).overlaps(new TimeBlock(NINE, TEN))).isFalse();
        assertThat(new TimeBlock(NINE, ELEVEN).overlaps(new TimeBlock(TEN, ELEVEN))).isTrue();
    }
}
