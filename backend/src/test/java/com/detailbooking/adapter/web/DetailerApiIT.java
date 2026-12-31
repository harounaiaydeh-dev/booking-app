package com.detailbooking.adapter.web;

import static org.assertj.core.api.Assertions.assertThat;

import com.detailbooking.FixedClock;
import com.detailbooking.TestDatabase;
import com.jayway.jsonpath.JsonPath;
import java.net.CookieManager;
import java.net.HttpCookie;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpRequest.BodyPublishers;
import java.net.http.HttpResponse;
import java.net.http.HttpResponse.BodyHandlers;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.json.JsonContent;
import org.springframework.test.json.JsonContentAssert;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Import({TestDatabase.class, FixedClock.class})
class DetailerApiIT {

    private static final String WEEKDAYS_NINE_TO_FIVE = """
            {"MONDAY": {"opensAt": "09:00", "closesAt": "17:00"}, "TUESDAY": {"opensAt": "09:00", "closesAt": "17:00"},
             "WEDNESDAY": {"opensAt": "09:00", "closesAt": "17:00"}, "THURSDAY": {"opensAt": "09:00", "closesAt": "17:00"},
             "FRIDAY": {"opensAt": "09:00", "closesAt": "17:00"}, "SATURDAY": {"opensAt": "09:00", "closesAt": "17:00"}}
            """;

    @LocalServerPort int port;
    @Autowired JdbcClient jdbc;

    private final CookieManager cookies = new CookieManager();
    private final HttpClient http = HttpClient.newBuilder().cookieHandler(cookies).build();

    @BeforeEach
    void startWithNoBookings() {
        jdbc.sql("TRUNCATE booking, day_off").update();
    }

    @ParameterizedTest
    @CsvSource({
        "GET, /api/admin/session",
        "GET, /api/admin/schedule?date=2027-04-26",
        "POST, /api/admin/bookings/1/complete",
        "PUT, /api/admin/services/1",
        "GET, /api/admin/hours",
        "PUT, /api/admin/hours",
        "PUT, /api/admin/days-off/2027-05-03",
        "DELETE, /api/admin/days-off/2027-05-03",
        "GET, /api/admin/stats",
        "GET, /api/admin/anything-added-later",
    })
    void nobodyGetsInWithoutLoggingIn(String method, String path) throws Exception {
        get("/api/admin/session");

        var response = send(method, path, "{}");

        assertThat(response.statusCode()).isEqualTo(401);
        assertThat(response.body()).isEmpty();
    }

    @Test
    void refusesAWrongLogin() throws Exception {
        assertThat(logIn("detailer@example.com", "wrong").statusCode()).isEqualTo(401);
        assertThat(logIn("someone@example.com", "a-test-password").statusCode()).isEqualTo(401);
        assertThat(get("/api/admin/session").statusCode()).isEqualTo(401);
    }

    @Test
    void logsInAndOut() throws Exception {
        logIn();
        assertThat(get("/api/admin/session").statusCode()).isEqualTo(204);

        assertThat(send("POST", "/api/admin/logout", "").statusCode()).isEqualTo(204);

        assertThat(get("/api/admin/session").statusCode()).isEqualTo(401);
    }

    @Test
    void refusesAChangeThatAnotherSiteTriggered() throws Exception {
        logIn();

        // Another site can make the browser send its cookies, but cannot read the token that the header needs.
        var forged = http.send(
                HttpRequest.newBuilder(uri("/api/admin/days-off/2027-05-03")).PUT(BodyPublishers.noBody()).build(),
                BodyHandlers.ofString());

        assertThat(forged.statusCode()).isEqualTo(403);
    }

    @Test
    void storesOnlyAHashOfThePassword() {
        assertThat(jdbc.sql("SELECT password_hash FROM detailer WHERE id = 1").query(String.class).single())
                .startsWith("{bcrypt}")
                .doesNotContain("a-test-password");
    }

    @Test
    void showsTheDaysJobsInOrderWithEverythingNeededToGetThere() throws Exception {
        logIn();
        book("2027-05-03T11:00:00-04:00");
        book("2027-05-03T09:00:00-04:00");
        book("2027-05-04T09:00:00-04:00");

        var response = get("/api/admin/schedule?date=2027-05-03");

        assertThat(response.statusCode()).isEqualTo(200);
        assertThat(JsonPath.<Integer>read(response.body(), "$.length()")).isEqualTo(2);
        json(response).isLenientlyEqualTo("""
                [
                  {
                    "serviceName": "Exterior wash",
                    "priceCents": 8000,
                    "startsAt": "2027-05-03T09:00:00-04:00",
                    "endsAt": "2027-05-03T10:00:00-04:00",
                    "travelMinutes": 30,
                    "status": "CONFIRMED",
                    "customer": {
                      "name": "Sam Lee",
                      "email": "sam@example.com",
                      "phone": "416-555-0100",
                      "address": "1 Example Street, Toronto"
                    }
                  },
                  {"startsAt": "2027-05-03T11:00:00-04:00"}
                ]
                """);
        assertThat(response.body()).doesNotContain("cancelToken");
    }

    @Test
    void completesAJobThatHasStartedOnlyOnce() throws Exception {
        logIn();
        book("2027-05-03T09:00:00-04:00");
        var id = jdbc.sql("SELECT id FROM booking").query(Long.class).single();
        var complete = "/api/admin/bookings/" + id + "/complete";

        var early = send("POST", complete, "");
        assertThat(early.statusCode()).isEqualTo(409);
        assertThat(early.body()).contains("This job has not started yet.");

        startedThisMorning();
        assertThat(send("POST", complete, "").statusCode()).isEqualTo(204);
        assertThat(jdbc.sql("SELECT status FROM booking").query(String.class).single()).isEqualTo("COMPLETED");
        assertThat(send("POST", complete, "").body()).contains("already completed");
        assertThat(send("POST", "/api/admin/bookings/999999/complete", "").statusCode()).isEqualTo(404);
    }

    @Test
    void cannotCompleteACancelledJob() throws Exception {
        logIn();
        book("2027-05-03T09:00:00-04:00");
        startedThisMorning();
        jdbc.sql("UPDATE booking SET status = 'CANCELLED'").update();
        var id = jdbc.sql("SELECT id FROM booking").query(Long.class).single();

        var response = send("POST", "/api/admin/bookings/" + id + "/complete", "");

        assertThat(response.statusCode()).isEqualTo(409);
        assertThat(response.body()).contains("cancelled");
    }

    @Test
    void aNewPriceDoesNotChangeEarlierBookings() throws Exception {
        logIn();
        book("2027-05-03T09:00:00-04:00");
        try {
            var changed = send("PUT", "/api/admin/services/1", service(9950, 90, "Hand wash"));

            assertThat(changed.statusCode()).isEqualTo(204);
            json(get("/api/services")).isLenientlyEqualTo("[" + service(9950, 90, "Hand wash") + ", {\"id\": 2}, {\"id\": 3}]");
            json(get("/api/admin/schedule?date=2027-05-03")).isLenientlyEqualTo(
                    "[{\"priceCents\": 8000, \"endsAt\": \"2027-05-03T10:00:00-04:00\"}]");
        } finally {
            send("PUT", "/api/admin/services/1", service(8000, 60, "Hand wash, wheels, windows and door frames"));
        }
    }

    @ParameterizedTest
    @ValueSource(strings = {
        "{\"priceCents\": 0, \"durationMinutes\": 60, \"description\": \"Hand wash\"}",
        "{\"priceCents\": -1, \"durationMinutes\": 60, \"description\": \"Hand wash\"}",
        "{\"priceCents\": 8000, \"durationMinutes\": 0, \"description\": \"Hand wash\"}",
        "{\"priceCents\": 8000, \"durationMinutes\": 1441, \"description\": \"Hand wash\"}",
        "{\"priceCents\": 8000, \"description\": \"Hand wash\"}",
        "{\"priceCents\": 8000, \"durationMinutes\": 60}",
        "{\"priceCents\": 8000, \"durationMinutes\": 60, \"description\": \"Two\\nlines\"}",
    })
    void refusesAServiceThatMakesNoSense(String body) throws Exception {
        logIn();

        assertThat(send("PUT", "/api/admin/services/1", body).statusCode()).isEqualTo(400);
    }

    @Test
    void saysWhenTheServiceToChangeDoesNotExist() throws Exception {
        logIn();

        assertThat(send("PUT", "/api/admin/services/99", service(8000, 60, "Hand wash")).statusCode())
                .isEqualTo(404);
    }

    @Test
    void newHoursChangeTheOpenTimes() throws Exception {
        logIn();
        try {
            var saved = send("PUT", "/api/admin/hours", "{\"SUNDAY\": {\"opensAt\": \"10:00\", \"closesAt\": \"11:30\"}}");

            assertThat(saved.statusCode()).isEqualTo(204);
            json(get("/api/admin/hours")).isLenientlyEqualTo(
                    "{\"hours\": {\"SUNDAY\": {\"opensAt\": \"10:00:00\", \"closesAt\": \"11:30:00\"}}, \"daysOff\": []}");
            json(get("/api/availability?serviceId=1&date=2027-05-02")).isLenientlyEqualTo(
                    "{\"startTimes\": [\"2027-05-02T10:00:00-04:00\", \"2027-05-02T10:30:00-04:00\"]}");
            json(get("/api/availability?serviceId=1&date=2027-05-03")).isLenientlyEqualTo("{\"startTimes\": []}");
        } finally {
            assertThat(send("PUT", "/api/admin/hours", WEEKDAYS_NINE_TO_FIVE).statusCode()).isEqualTo(204);
        }
    }

    @ParameterizedTest
    @ValueSource(strings = {
        "{\"MONDAY\": {\"opensAt\": \"17:00\", \"closesAt\": \"09:00\"}}",
        "{\"MONDAY\": {\"opensAt\": \"09:00\", \"closesAt\": \"09:00\"}}",
        "{\"MONDAY\": {\"opensAt\": \"09:00\"}}",
        "{\"MONDAY\": null}",
        "{\"SOMEDAY\": {\"opensAt\": \"09:00\", \"closesAt\": \"17:00\"}}",
        "",
    })
    void refusesHoursThatMakeNoSense(String body) throws Exception {
        logIn();

        assertThat(send("PUT", "/api/admin/hours", body).statusCode()).isEqualTo(400);
    }

    @Test
    void aDayOffClosesTheDayAndReportsTheJobsAlreadyBooked() throws Exception {
        logIn();
        book("2027-05-03T09:00:00-04:00");

        var added = send("PUT", "/api/admin/days-off/2027-05-03", "");
        var addedAgain = send("PUT", "/api/admin/days-off/2027-05-03", "");

        assertThat(added.statusCode()).isEqualTo(200);
        json(added).isStrictlyEqualTo("{\"jobsStillBooked\": 1}");
        assertThat(addedAgain.statusCode()).isEqualTo(200);
        json(get("/api/admin/hours")).extractingPath("$.daysOff").asArray().containsExactly("2027-05-03");
        json(get("/api/availability?serviceId=1&date=2027-05-03")).isLenientlyEqualTo("{\"startTimes\": []}");

        assertThat(send("DELETE", "/api/admin/days-off/2027-05-03", "").statusCode()).isEqualTo(204);
        json(get("/api/admin/hours")).extractingPath("$.daysOff").asArray().isEmpty();
    }

    @ParameterizedTest
    @CsvSource({
        "/api/admin/days-off/2027-04-25, 422",
        "/api/admin/days-off/2029-01-01, 422",
        "/api/admin/days-off/soon, 400",
        "/api/admin/days-off/+999999999-12-31, 400",
    })
    void refusesADayOffItCannotUse(String path, int status) throws Exception {
        logIn();

        assertThat(send("PUT", path, "").statusCode()).isEqualTo(status);
    }

    @Test
    void theDashboardAddsUpCompletedJobs() throws Exception {
        logIn();
        book("2027-05-03T09:00:00-04:00");
        startedThisMorning();
        jdbc.sql("UPDATE booking SET status = 'COMPLETED'").update();

        var response = get("/api/admin/stats");

        assertThat(response.statusCode()).isEqualTo(200);
        assertThat(JsonPath.<Integer>read(response.body(), "$.revenue.length()")).isEqualTo(12);
        json(response).extractingPath("$.revenue[11]").asMap()
                .containsEntry("month", "2027-04").containsEntry("cents", 8000);
        json(response).isLenientlyEqualTo("""
                {
                  "popularServices": [{"name": "Exterior wash", "jobs": 1}],
                  "customers": 1, "repeatCustomers": 0, "bookings": 1, "cancelledBookings": 0
                }
                """);
    }

    /** Moves the only booking to 9:00 this morning, three hours before the fixed clock. */
    private void startedThisMorning() {
        jdbc.sql("""
                UPDATE booking SET starts_at = '2027-04-26T09:00:00-04:00', ends_at = '2027-04-26T10:00:00-04:00',
                                   blocked_until = '2027-04-26T10:30:00-04:00'
                """).update();
    }

    private void logIn() throws Exception {
        assertThat(logIn("detailer@example.com", "a-test-password").statusCode()).isEqualTo(204);
    }

    private HttpResponse<String> logIn(String email, String password) throws Exception {
        get("/api/admin/session");
        return http.send(
                HttpRequest.newBuilder(uri("/api/admin/login"))
                        .header("Content-Type", "application/x-www-form-urlencoded")
                        .header("X-XSRF-TOKEN", csrfToken())
                        .POST(BodyPublishers.ofString("email=" + email + "&password=" + password))
                        .build(),
                BodyHandlers.ofString());
    }

    private void book(String startsAt) throws Exception {
        var response = send("POST", "/api/bookings", """
                {
                  "serviceId": 1,
                  "startsAt": "%s",
                  "customer": {
                    "name": "Sam Lee", "email": "sam@example.com",
                    "phone": "416-555-0100", "address": "1 Example Street, Toronto"
                  }
                }
                """.formatted(startsAt));
        assertThat(response.statusCode()).isEqualTo(201);
    }

    private static String service(int priceCents, int durationMinutes, String description) {
        return "{\"priceCents\": %d, \"durationMinutes\": %d, \"description\": \"%s\"}"
                .formatted(priceCents, durationMinutes, description);
    }

    private HttpResponse<String> get(String path) throws Exception {
        return http.send(HttpRequest.newBuilder(uri(path)).build(), BodyHandlers.ofString());
    }

    private HttpResponse<String> send(String method, String path, String body) throws Exception {
        return http.send(
                HttpRequest.newBuilder(uri(path))
                        .header("Content-Type", "application/json")
                        .header("X-XSRF-TOKEN", csrfToken())
                        .method(method, method.equals("GET") ? BodyPublishers.noBody() : BodyPublishers.ofString(body))
                        .build(),
                BodyHandlers.ofString());
    }

    private String csrfToken() {
        return cookies.getCookieStore().getCookies().stream()
                .filter(cookie -> cookie.getName().equals("XSRF-TOKEN"))
                .map(HttpCookie::getValue)
                .findFirst()
                .orElse("missing");
    }

    private URI uri(String path) {
        return URI.create("http://localhost:" + port + path);
    }

    private static JsonContentAssert json(HttpResponse<String> response) {
        return new JsonContentAssert(new JsonContent(response.body()));
    }
}
