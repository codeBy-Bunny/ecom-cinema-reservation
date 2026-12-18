package com.cinemaproject.app.service;

import com.cinemaproject.app.repository.FilmRepository;
import com.cinemaproject.app.repository.search.FilmSearchRepository;
import org.springframework.stereotype.Service;

/* Service that permit to indexes some table in ElasticSearch */
@Service
public class ElasticsearchIndexService {

    private final FilmRepository filmRepository;
    private final FilmSearchRepository filmSearchRepository;

    public ElasticsearchIndexService(FilmRepository filmRepository, FilmSearchRepository filmSearchRepository) {
        this.filmRepository = filmRepository;
        this.filmSearchRepository = filmSearchRepository;
    }

    public void reindexFilms() {
        filmRepository.findAll().forEach(filmSearchRepository::index);
    }
}
