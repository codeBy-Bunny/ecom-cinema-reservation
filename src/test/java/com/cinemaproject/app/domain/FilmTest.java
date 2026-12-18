package com.cinemaproject.app.domain;

import static com.cinemaproject.app.domain.FilmTestSamples.*;
import static org.assertj.core.api.Assertions.assertThat;

import com.cinemaproject.app.web.rest.TestUtil;
import org.junit.jupiter.api.Test;

class FilmTest {

    @Test
    void equalsVerifier() throws Exception {
        TestUtil.equalsVerifier(Film.class);
        Film film1 = getFilmSample1();
        Film film2 = new Film();
        assertThat(film1).isNotEqualTo(film2);

        film2.setId(film1.getId());
        assertThat(film1).isEqualTo(film2);

        film2 = getFilmSample2();
        assertThat(film1).isNotEqualTo(film2);
    }
}
