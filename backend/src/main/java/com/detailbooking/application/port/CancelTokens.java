package com.detailbooking.application.port;

/** Makes the secret part of a customer’s private cancel link. */
public interface CancelTokens {

    String next();
}
