package com.detailbooking.adapter.web;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
class SessionController {

    /** Tells the page whether the detailer is logged in. The security rules answer 401 when they are not. */
    @GetMapping("/api/admin/session")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void session() {}
}
