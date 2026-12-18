package com.cinemaproject.app.domain;

import java.util.Random;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicLong;

public class FilmTestSamples {

    private static final Random random = new Random();
    private static final AtomicLong longCount = new AtomicLong(random.nextInt() + 2L * Integer.MAX_VALUE);
    private static final AtomicInteger intCount = new AtomicInteger(random.nextInt() + 2 * Short.MAX_VALUE);

    public static Film getFilmSample1() {
        return new Film().id(1L).titre("titre1").description("description1").duree(1);
    }

    public static Film getFilmSample2() {
        return new Film().id(2L).titre("titre2").description("description2").duree(2);
    }

    public static Film getFilmRandomSampleGenerator() {
        return new Film()
            .id(longCount.incrementAndGet())
            .titre(UUID.randomUUID().toString())
            .description(UUID.randomUUID().toString())
            .duree(intCount.incrementAndGet());
    }
}
