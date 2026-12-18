package com.cinemaproject.app.domain;

import java.util.Random;
import java.util.concurrent.atomic.AtomicLong;

public class SeanceTestSamples {

    private static final Random random = new Random();
    private static final AtomicLong longCount = new AtomicLong(random.nextInt() + 2L * Integer.MAX_VALUE);

    public static Seance getSeanceSample1() {
        return new Seance().id(1L);
    }

    public static Seance getSeanceSample2() {
        return new Seance().id(2L);
    }

    public static Seance getSeanceRandomSampleGenerator() {
        return new Seance().id(longCount.incrementAndGet());
    }
}
