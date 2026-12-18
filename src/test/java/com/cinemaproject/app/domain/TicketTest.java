package com.cinemaproject.app.domain;

import static com.cinemaproject.app.domain.PlaceTestSamples.*;
import static com.cinemaproject.app.domain.ReservationTestSamples.*;
import static com.cinemaproject.app.domain.SeanceTestSamples.*;
import static com.cinemaproject.app.domain.TicketTestSamples.*;
import static org.assertj.core.api.Assertions.assertThat;

import com.cinemaproject.app.web.rest.TestUtil;
import org.junit.jupiter.api.Test;

class TicketTest {

    @Test
    void equalsVerifier() throws Exception {
        TestUtil.equalsVerifier(Ticket.class);
        Ticket ticket1 = getTicketSample1();
        Ticket ticket2 = new Ticket();
        assertThat(ticket1).isNotEqualTo(ticket2);

        ticket2.setId(ticket1.getId());
        assertThat(ticket1).isEqualTo(ticket2);

        ticket2 = getTicketSample2();
        assertThat(ticket1).isNotEqualTo(ticket2);
    }

    @Test
    void reservationTest() {
        Ticket ticket = getTicketRandomSampleGenerator();
        Reservation reservationBack = getReservationRandomSampleGenerator();

        ticket.setReservation(reservationBack);
        assertThat(ticket.getReservation()).isEqualTo(reservationBack);

        ticket.reservation(null);
        assertThat(ticket.getReservation()).isNull();
    }

    @Test
    void seanceTest() {
        Ticket ticket = getTicketRandomSampleGenerator();
        Seance seanceBack = getSeanceRandomSampleGenerator();

        ticket.setSeance(seanceBack);
        assertThat(ticket.getSeance()).isEqualTo(seanceBack);

        ticket.seance(null);
        assertThat(ticket.getSeance()).isNull();
    }

    @Test
    void placeTest() {
        Ticket ticket = getTicketRandomSampleGenerator();
        Place placeBack = getPlaceRandomSampleGenerator();

        ticket.setPlace(placeBack);
        assertThat(ticket.getPlace()).isEqualTo(placeBack);

        ticket.place(null);
        assertThat(ticket.getPlace()).isNull();
    }
}
