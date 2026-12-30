package com.detailbooking.domain;

/** Who the job is for, and where the detailer drives to. */
public record Customer(String name, String email, String phone, String address) {

    public Customer {
        requireText(name, "name");
        requireText(email, "email");
        requireText(phone, "phone");
        requireText(address, "address");
    }

    private static void requireText(String value, String field) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException("A customer needs this detail: " + field);
        }
    }
}
