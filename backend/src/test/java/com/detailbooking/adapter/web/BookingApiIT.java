package com.detailbooking.adapter.web;

import static org.assertj.core.api.Assertions.assertThat;

import com.detailbooking.TestDatabase;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpRequest.BodyPublishers;
import java.net.http.HttpResponse;
import java.net.http.HttpResponse.BodyHandlers;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.concurrent.CompletableFuture;
import java.util.stream.Stream;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.context.annotation.Primary;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.json.JsonContent;
import org.springframework.test.json.JsonContentAssert;

/** Sends real HTTP requests to the running app. The clock is fixed at noon in Toronto on Monday 26 April 2027. */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Import(TestDatabase.class)
class BookingApiIT {

    private static final String NINE = "2027-05-03T09:00:00-04:00";

    @TestConfiguration(proxyBeanMethods = false)
    static class FixedClock {

        @Bean
        @Primary
        Clock fixedClock() {
            return Clock.fixed(Instant.parse("2027-04-26T16:00:00Z"), ZoneOffset.UTC);
        }
    }

    @LocalServerPort int port;
    @Autowired JdbcClient jdbc;

    private final HttpClient http = HttpClient.newHttpClient();

    @BeforeEach
    void startWithNoBookings() {
        jdbc.sql("TRUNCATE booking, day_off").update();
    }

    @Test
    void listsServicesWithPriceAndLength() throws Exception {
        var response = get("/api/services");

        assertThat(response.statusCode()).isEqualTo(200);
        json(response).isLenientlyEqualTo("""
                [
                  {"id": 1, "name": "Exterior wash", "priceCents": 8000, "durationMinutes": 60},
                  {"id": 2, "name": "Interior detail", "priceCents": 15000, "durationMinutes": 120},
                  {"id": 3, "name": "Full detail", "priceCents": 24000, "durationMinutes": 210}
                ]
                """);
    }

    @Test
    void bookingATimeRemovesItFromTheOpenTimes() throws Exception {
        assertThat(get("/api/availability?serviceId=1&date=2027-05-03").body()).contains(NINE);

        var booked = book(NINE);

        assertThat(booked.statusCode()).isEqualTo(201);
        json(booked).isLenientlyEqualTo("""
                {
                  "serviceName": "Exterior wash",
                  "priceCents": 8000,
                  "startsAt": "2027-05-03T09:00:00-04:00",
                  "endsAt": "2027-05-03T10:00:00-04:00"
                }
                """);
        json(booked).extractingPath("$.cancelToken").asString().hasSizeGreaterThanOrEqualTo(43);
        assertThat(get("/api/availability?serviceId=1&date=2027-05-03").body())
                .doesNotContain(NINE)
                .contains("2027-05-03T10:30:00-04:00");
    }

    @Test
    void keepsCustomerDetailsOutOfTheResponse() throws Exception {
        var response = book(NINE);

        assertThat(response.statusCode()).isEqualTo(201);
        assertThat(response.body()).doesNotContain("Sam Lee", "sam@example.com", "416-555-0100", "Example Street");
    }

    @Test
    void hasNoOpenTimesOnADayOff() throws Exception {
        jdbc.sql("INSERT INTO day_off (detailer_id, date) VALUES (1, '2027-05-03')").update();

        json(get("/api/availability?serviceId=1&date=2027-05-03"))
                .isLenientlyEqualTo("{\"date\": \"2027-05-03\", \"startTimes\": []}");
    }

    @Test
    void oneOfTwentySimultaneousRequestsSucceedsAndTheRestAreToldTheTimeIsTaken() {
        var responses = Stream.generate(() -> http.sendAsync(bookingRequest(bookingBody(NINE)), BodyHandlers.ofString()))
                .limit(20)
                .toList()
                .stream()
                .map(CompletableFuture::join)
                .map(HttpResponse::statusCode)
                .toList();

        assertThat(responses).filteredOn(status -> status == 201).hasSize(1);
        assertThat(responses).filteredOn(status -> status == 409).hasSize(19);
    }

    @ParameterizedTest(name = "{1}: {0}")
    @CsvSource({
        "2027-04-19T09:00:00-04:00, in the past",
        "2027-05-03T07:00:00-04:00, before opening",
        "2027-05-03T16:30:00-04:00, would end after closing",
        "2027-05-03T09:10:00-04:00, not on the half hour",
        "2027-05-02T09:00:00-04:00, closed on Sundays",
        "+900000000-01-01T09:00:00Z, absurdly far away",
    })
    void refusesATimeThatBreaksTheRules(String startsAt, String why) throws Exception {
        assertThat(book(startsAt).statusCode()).isEqualTo(422);
    }

    @ParameterizedTest
    @ValueSource(strings = {"name", "email", "phone", "address"})
    void namesTheContactDetailThatIsMissing(String field) throws Exception {
        var response = post(bookingBody(NINE).replaceAll("\"" + field + "\": \"[^\"]*\"", "\"" + field + "\": \" \""));

        assertThat(response.statusCode()).isEqualTo(400);
        json(response).extractingPath("$.errors").asMap().containsKey("customer." + field);
    }

    @ParameterizedTest
    @ValueSource(strings = {
        "",
        "not json",
        "{}",
        "{\"serviceId\": 1, \"startsAt\": \"tomorrow\"}",
    })
    void refusesABodyItCannotUse(String body) throws Exception {
        assertThat(post(body).statusCode()).isEqualTo(400);
    }

    @Test
    void refusesTextTheDatabaseCannotStore() throws Exception {
        assertThat(post(bookingBody(NINE).replace("Sam Lee", "Sam\\u0000Lee")).statusCode()).isEqualTo(400);
        assertThat(post(bookingBody(NINE).replace("Sam Lee", "x".repeat(101))).statusCode()).isEqualTo(400);
    }

    @Test
    void acceptsNamesFromAnyLanguage() throws Exception {
        assertThat(post(bookingBody(NINE).replace("Sam Lee", "Zoë O’Brien-李")).statusCode()).isEqualTo(201);
        assertThat(jdbc.sql("SELECT customer_name FROM booking").query(String.class).single())
                .isEqualTo("Zoë O’Brien-李");
    }

    @Test
    void saysWhenTheServiceDoesNotExist() throws Exception {
        var response = get("/api/availability?serviceId=99&date=2027-05-03");

        assertThat(response.statusCode()).isEqualTo(404);
        assertThat(response.body()).contains("There is no service with the number 99.");
        assertThat(post(bookingBody(NINE).replace("\"serviceId\": 1", "\"serviceId\": 99")).statusCode())
                .isEqualTo(404);
    }

    @ParameterizedTest
    @ValueSource(strings = {
        "/api/availability",
        "/api/availability?serviceId=1",
        "/api/availability?serviceId=1&date=2027-02-30",
        "/api/availability?serviceId=wash&date=2027-05-03",
    })
    void refusesAnUnclearQuestionAboutOpenTimes(String path) throws Exception {
        assertThat(get(path).statusCode()).isEqualTo(400);
    }

    private HttpResponse<String> get(String path) throws Exception {
        return http.send(HttpRequest.newBuilder(uri(path)).build(), BodyHandlers.ofString());
    }

    private HttpResponse<String> book(String startsAt) throws Exception {
        return post(bookingBody(startsAt));
    }

    private HttpResponse<String> post(String body) throws Exception {
        return http.send(bookingRequest(body), BodyHandlers.ofString());
    }

    private HttpRequest bookingRequest(String body) {
        return HttpRequest.newBuilder(uri("/api/bookings"))
                .header("Content-Type", "application/json")
                .POST(BodyPublishers.ofString(body))
                .build();
    }

    private static String bookingBody(String startsAt) {
        return """
                {
                  "serviceId": 1,
                  "startsAt": "%s",
                  "customer": {
                    "name": "Sam Lee",
                    "email": "sam@example.com",
                    "phone": "416-555-0100",
                    "address": "1 Example Street, Toronto"
                  }
                }
                """.formatted(startsAt);
    }

    private URI uri(String path) {
        return URI.create("http://localhost:" + port + path);
    }

    private static JsonContentAssert json(HttpResponse<String> response) {
        return new JsonContentAssert(new JsonContent(response.body()));
    }
}
