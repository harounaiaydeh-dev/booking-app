package com.detailbooking.adapter.security;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Component;

/** Finds the detailer who is logging in. */
@Component
class DetailerAccounts implements UserDetailsService {

    private final JdbcClient jdbc;

    DetailerAccounts(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    public UserDetails loadUserByUsername(String email) {
        return jdbc.sql("SELECT email, password_hash FROM detailer WHERE lower(email) = lower(?)")
                .param(email.strip())
                .query((row, number) ->
                        User.withUsername(row.getString("email")).password(row.getString("password_hash")).build())
                .optional()
                .orElseThrow(() -> new UsernameNotFoundException("No detailer has this email"));
    }
}
