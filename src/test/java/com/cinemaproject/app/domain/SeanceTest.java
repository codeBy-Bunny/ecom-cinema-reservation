package com.cinemaproject.app.domain;

import static com.cinemaproject.app.domain.FilmTestSamples.*;
import static com.cinemaproject.app.domain.SeanceTestSamples.*;
import static org.assertj.core.api.Assertions.assertThat;

import com.cinemaproject.app.web.rest.TestUtil;
import org.junit.jupiter.api.Test;

class SeanceTest {

    @Test
    void equalsVerifier() throws Exception {
        TestUtil.equalsVerifier(Seance.class);
        Seance seance1 = getSeanceSample1();
        Seance seance2 = new Seance();
        assertThat(seance1).isNotEqualTo(seance2);

        seance2.setId(seance1.getId());
        assertThat(seance1).isEqualTo(seance2);

        seance2 = getSeanceSample2();
        assertThat(seance1).isNotEqualTo(seance2);
    }

    @Test
    void filmTest() {
        Seance seance = getSeanceRandomSampleGenerator();
        Film filmBack = getFilmRandomSampleGenerator();

        seance.setFilm(filmBack);
        assertThat(seance.getFilm()).isEqualTo(filmBack);

        seance.film(null);
        assertThat(seance.getFilm()).isNull();
    }
}
