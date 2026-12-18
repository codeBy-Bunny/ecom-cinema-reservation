package com.cinemaproject.app.domain;

import java.util.Random;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicLong;

public class PlaceTestSamples {

    private static final Random random = new Random();
    private static final AtomicLong longCount = new AtomicLong(random.nextInt() + 2L * Integer.MAX_VALUE);
    private static final AtomicInteger intCount = new AtomicInteger(random.nextInt() + 2 * Short.MAX_VALUE);

    public static Place getPlaceSample1() {
        return new Place().id(1L).numero(1).rangee("rangee1");
    }

    public static Place getPlaceSample2() {
        return new Place().id(2L).numero(2).rangee("rangee2");
    }

    public static Place getPlaceRandomSampleGenerator() {
        return new Place().id(longCount.incrementAndGet()).numero(intCount.incrementAndGet()).rangee(UUID.randomUUID().toString());
    }
}
