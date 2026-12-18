
package ecom;

import io.gatling.javaapi.core.Simulation;

import static io.gatling.javaapi.core.CoreDsl.*;
import static io.gatling.javaapi.http.HttpDsl.*;

public class EcomSmokeSimulation extends Simulation {

    private final String baseUrl =
        System.getProperty("baseUrl", "http://127.0.0.1:8080");

    {
        var httpProtocol = http
            .baseUrl(baseUrl)
            .acceptHeader("text/html,application/xhtml+xml");

        var browse = scenario("ECOM homepage")
            .exec(
                http("GET /")
                    .get("/")
                    .check(status().is(200))
            );

        setUp(
            browse.injectOpen(
                atOnceUsers(1),
                rampUsers(2).during(10)
            )
        )
        .protocols(httpProtocol)
        .assertions(
            global().failedRequests().count().is(0L)
        );
    }
}
