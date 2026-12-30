package com.detailbooking.adapter.web;

import java.time.LocalDate;
import org.springframework.core.convert.converter.Converter;
import org.springframework.stereotype.Component;

/** Reads dates such as 2027-05-03. Java would also accept the year 999999999, which the database cannot store. */
@Component
class DateFormat implements Converter<String, LocalDate> {

    private static final int LENGTH = "2027-05-03".length();

    @Override
    public LocalDate convert(String text) {
        if (text.length() != LENGTH) {
            throw new IllegalArgumentException("A date looks like 2027-05-03");
        }
        return LocalDate.parse(text);
    }
}
