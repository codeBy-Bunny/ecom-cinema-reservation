package com.cinemaproject.app.domain;

import java.util.Random;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicLong;

public class TicketTestSamples {

    private static final Random random = new Random();
    private static final AtomicLong longCount = new AtomicLong(random.nextInt() + 2L * Integer.MAX_VALUE);

    public static Ticket getTicketSample1() {
        return new Ticket().id(1L).codeTicket("codeTicket1");
    }

    public static Ticket getTicketSample2() {
        return new Ticket().id(2L).codeTicket("codeTicket2");
    }

    public static Ticket getTicketRandomSampleGenerator() {
        return new Ticket().id(longCount.incrementAndGet()).codeTicket(UUID.randomUUID().toString());
    }
}
