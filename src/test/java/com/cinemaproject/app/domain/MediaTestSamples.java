package com.cinemaproject.app.domain;

import java.util.Random;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicLong;

public class MediaTestSamples {

    private static final Random random = new Random();
    private static final AtomicLong longCount = new AtomicLong(random.nextInt() + 2L * Integer.MAX_VALUE);
    private static final AtomicInteger intCount = new AtomicInteger(random.nextInt() + 2 * Short.MAX_VALUE);

    public static Media getMediaSample1() {
        return new Media().id(1L).url("url1").titre("titre1").ordre(1);
    }

    public static Media getMediaSample2() {
        return new Media().id(2L).url("url2").titre("titre2").ordre(2);
    }

    public static Media getMediaRandomSampleGenerator() {
        return new Media()
            .id(longCount.incrementAndGet())
            .url(UUID.randomUUID().toString())
            .titre(UUID.randomUUID().toString())
            .ordre(intCount.incrementAndGet());
    }
}
