package com.detailbooking.adapter.persistence;

import com.detailbooking.domain.Booking;
import com.detailbooking.domain.BookingStatus;
import com.detailbooking.domain.Customer;
import com.detailbooking.domain.DetailingService;
import com.detailbooking.domain.Price;
import com.detailbooking.domain.TimeBlock;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Duration;
import java.time.Instant;

@Entity
@Table(name = "booking")
class BookingEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private long detailerId;
    private long serviceId;
    private long priceCents;
    private Instant startsAt;
    private Instant endsAt;
    private Instant blockedUntil;

    @Enumerated(EnumType.STRING)
    private BookingStatus status;

    private String customerName;
    private String customerEmail;
    private String customerPhone;
    private String customerAddress;
    private String cancelToken;

    protected BookingEntity() {}

    static BookingEntity from(Booking booking) {
        var entity = new BookingEntity();
        entity.detailerId = booking.detailerId();
        entity.serviceId = booking.service().id();
        entity.priceCents = booking.service().price().cents();
        entity.startsAt = booking.startsAt();
        entity.endsAt = booking.endsAt();
        entity.blockedUntil = booking.blocked().end();
        entity.status = booking.status();
        entity.customerName = booking.customer().name();
        entity.customerEmail = booking.customer().email();
        entity.customerPhone = booking.customer().phone();
        entity.customerAddress = booking.customer().address();
        entity.cancelToken = booking.cancelToken();
        return entity;
    }

    long id() {
        return id;
    }

    long serviceId() {
        return serviceId;
    }

    Booking toDomain(String serviceName) {
        return new Booking(
                detailerId,
                new DetailingService(serviceId, serviceName, new Price(priceCents), Duration.between(startsAt, endsAt)),
                startsAt,
                block(),
                new Customer(customerName, customerEmail, customerPhone, customerAddress),
                cancelToken,
                status);
    }

    TimeBlock block() {
        return new TimeBlock(startsAt, blockedUntil);
    }
}
