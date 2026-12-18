package com.cinemaproject.app;

import com.cinemaproject.app.config.AsyncSyncConfiguration;
import com.cinemaproject.app.config.ElasticsearchTestConfiguration;
import com.cinemaproject.app.config.ElasticsearchTestContainer;
import com.cinemaproject.app.config.EmbeddedSQL;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;
import org.springframework.boot.test.context.SpringBootTest;

/**
 * Base composite annotation for integration tests.
 */
@Target(ElementType.TYPE)
@Retention(RetentionPolicy.RUNTIME)
@SpringBootTest(
    classes = {
        CinemaProjectApp.class,
        AsyncSyncConfiguration.class,
        com.cinemaproject.app.config.JacksonHibernateConfiguration.class,
        ElasticsearchTestContainer.class,
        ElasticsearchTestConfiguration.class,
    }
)
@EmbeddedSQL
public @interface IntegrationTest {}
