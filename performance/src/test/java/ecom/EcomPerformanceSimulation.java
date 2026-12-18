
package ecom;

import io.gatling.javaapi.core.*;
import io.gatling.javaapi.http.*;

import java.time.Duration;

import static io.gatling.javaapi.core.CoreDsl.*;
import static io.gatling.javaapi.http.HttpDsl.*;

public class EcomPerformanceSimulation extends Simulation {

    String baseUrl = System.getProperty(
        "baseUrl", "http://localhost:8080"
    );

    String profile = System.getProperty(
        "gatlingProfile", "smoke"
    );

    HttpProtocolBuilder httpProtocol = http
        .baseUrl(baseUrl)
        .acceptHeader("text/html")
        .userAgentHeader("ECOM-Gatling-Test");

    ScenarioBuilder browseCinema = scenario("Browse ECOM")
        .exec(
            http("GET Homepage")
                .get("/")
                .check(status().in(200, 304))
        )
        .pause(Duration.ofSeconds(2))
        .repeat(3).on(
            exec(
                http("GET Homepage Repeat")
                    .get("/")
                    .check(status().in(200, 304))
            ).pause(Duration.ofSeconds(1))
        );

    {
        if (profile.equals("smoke")) {
            setUp(
                browseCinema.injectOpen(
                    atOnceUsers(1)
                )
            ).protocols(httpProtocol)
             .assertions(
                 global().failedRequests().count().is(0L)
             );

        } else if (profile.equals("baseline")) {
            setUp(
                browseCinema.injectOpen(
                    constantUsersPerSec(1).during(30)
                )
            ).protocols(httpProtocol)
             .assertions(
                 global().failedRequests().percent().lt(1.0),
                 global().responseTime().percentile3().lt(2000)
             );

        } else if (profile.equals("load")) {
            setUp(
                browseCinema.injectOpen(
                    rampUsersPerSec(1).to(5).during(60),
                    constantUsersPerSec(5).during(60)
                )
            ).protocols(httpProtocol)
             .assertions(
                 global().failedRequests().percent().lt(1.0),
                 global().responseTime().percentile3().lt(2000)
             );

        } else if (profile.equals("soak")) {
            setUp(
                browseCinema.injectOpen(
                    constantUsersPerSec(2).during(300)
                )
            ).protocols(httpProtocol)
             .assertions(
                 global().failedRequests().percent().lt(1.0),
                 global().responseTime().percentile3().lt(2000)
             );

        } else {
            throw new IllegalArgumentException(
                "Unknown Gatling profile: " + profile
            );
        }
    }
}
