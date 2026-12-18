package com.cinemaproject.app.domain;

import static com.cinemaproject.app.domain.FilmTestSamples.*;
import static com.cinemaproject.app.domain.MediaTestSamples.*;
import static org.assertj.core.api.Assertions.assertThat;

import com.cinemaproject.app.web.rest.TestUtil;
import org.junit.jupiter.api.Test;

class MediaTest {

    @Test
    void equalsVerifier() throws Exception {
        TestUtil.equalsVerifier(Media.class);
        Media media1 = getMediaSample1();
        Media media2 = new Media();
        assertThat(media1).isNotEqualTo(media2);

        media2.setId(media1.getId());
        assertThat(media1).isEqualTo(media2);

        media2 = getMediaSample2();
        assertThat(media1).isNotEqualTo(media2);
    }

    @Test
    void filmTest() {
        Media media = getMediaRandomSampleGenerator();
        Film filmBack = getFilmRandomSampleGenerator();

        media.setFilm(filmBack);
        assertThat(media.getFilm()).isEqualTo(filmBack);

        media.film(null);
        assertThat(media.getFilm()).isNull();
    }
}
