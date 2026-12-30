package com.detailbooking.adapter.security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/** Saves the login from the settings when the app starts. The database only ever holds a hash of the password. */
@Component
class DetailerLoginSetup implements ApplicationRunner {

    private final JdbcClient jdbc;
    private final PasswordEncoder passwords;
    private final long detailerId;
    private final String email;
    private final String password;

    DetailerLoginSetup(
            JdbcClient jdbc,
            PasswordEncoder passwords,
            @Value("${booking.detailer-id}") long detailerId,
            @Value("${detailer.email}") String email,
            @Value("${detailer.password}") String password) {
        this.jdbc = jdbc;
        this.passwords = passwords;
        this.detailerId = detailerId;
        this.email = email.strip();
        this.password = password;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (email.isEmpty() || password.isBlank()) {
            throw new IllegalStateException("Set DETAILER_EMAIL and DETAILER_PASSWORD before starting the app");
        }
        jdbc.sql("UPDATE detailer SET email = ?, password_hash = ? WHERE id = ?")
                .params(email, passwords.encode(password), detailerId)
                .update();
    }
}
