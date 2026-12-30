package com.detailbooking.adapter.security;

import com.detailbooking.application.port.CancelTokens;
import java.security.SecureRandom;
import java.util.Base64;
import org.springframework.stereotype.Component;

/** Makes tokens that cannot be guessed: 256 random bits, written with characters that are safe in a link. */
@Component
class RandomCancelTokens implements CancelTokens {

    private static final int BYTES = 32;

    private final SecureRandom random = new SecureRandom();

    @Override
    public String next() {
        var bytes = new byte[BYTES];
        random.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }
}
