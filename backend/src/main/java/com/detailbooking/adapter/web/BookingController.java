package com.detailbooking.adapter.web;

import com.detailbooking.application.BookJob;
import com.detailbooking.domain.Booking;
import com.detailbooking.domain.Customer;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
class BookingController {

    private final BookJob bookJob;
    private final ZoneId detailerZone;

    BookingController(BookJob bookJob, ZoneId detailerZone) {
        this.bookJob = bookJob;
        this.detailerZone = detailerZone;
    }

    @PostMapping("/api/bookings")
    @ResponseStatus(HttpStatus.CREATED)
    BookingResponse book(@Valid @RequestBody BookingRequest request) {
        return BookingResponse.from(bookJob.book(request.toUseCase()), detailerZone);
    }

    record BookingRequest(
            @NotNull Long serviceId, @NotNull OffsetDateTime startsAt, @NotNull @Valid CustomerRequest customer) {

        BookJob.Request toUseCase() {
            return new BookJob.Request(serviceId, startsAt.toInstant(), customer.toDomain());
        }
    }

    record CustomerRequest(
            @NotBlank @Size(max = 100) @OneLine String name,
            @NotBlank @Size(max = 254) @OneLine @Email String email,
            @NotBlank @Size(max = 30) @OneLine String phone,
            @NotBlank @Size(max = 300) @OneLine String address) {

        Customer toDomain() {
            return new Customer(name.strip(), email.strip(), phone.strip(), address.strip());
        }
    }

    /** Leaves out the customer’s details, which belong only on the detailer’s pages. */
    record BookingResponse(
            String serviceName,
            long priceCents,
            OffsetDateTime startsAt,
            OffsetDateTime endsAt,
            String cancelToken) {

        static BookingResponse from(Booking booking, ZoneId zone) {
            return new BookingResponse(
                    booking.service().name(),
                    booking.service().price().cents(),
                    booking.startsAt().atZone(zone).toOffsetDateTime(),
                    booking.endsAt().atZone(zone).toOffsetDateTime(),
                    booking.cancelToken());
        }
    }
}
