package com.cinemaproject.app.web.rest;

import com.cinemaproject.app.domain.Film;
import com.cinemaproject.app.repository.FilmRepository;
import com.cinemaproject.app.repository.search.FilmSearchRepository;
import com.cinemaproject.app.web.rest.errors.BadRequestAlertException;
import com.cinemaproject.app.web.rest.errors.ElasticsearchExceptionMapper;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import java.net.URI;
import java.net.URISyntaxException;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.function.Consumer;
import java.util.stream.StreamSupport;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import tech.jhipster.web.util.HeaderUtil;
import tech.jhipster.web.util.ResponseUtil;

/**
 * REST controller for managing {@link com.cinemaproject.app.domain.Film}.
 */
@RestController
@RequestMapping("/api/film")
@Transactional(rollbackFor = Exception.class)
public class FilmResource {

    private static final Logger LOG = LoggerFactory.getLogger(FilmResource.class);

    private static final String ENTITY_NAME = "film";

    @Value("${jhipster.clientApp.name:cinemaProject}")
    private String applicationName;

    private final FilmRepository filmRepository;

    private final FilmSearchRepository filmSearchRepository;

    public FilmResource(FilmRepository filmRepository, FilmSearchRepository filmSearchRepository) {
        this.filmRepository = filmRepository;
        this.filmSearchRepository = filmSearchRepository;
    }

    /**
     * {@code POST  /films} : Create a new film.
     *
     * @param film the film to create.
     * @return the {@link ResponseEntity} with status {@code 201 (Created)} and with body the new film, or with status {@code 400 (Bad Request)} if the film already has an ID.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PostMapping("")
    public ResponseEntity<Film> createFilm(@Valid @RequestBody Film film) throws URISyntaxException {
        LOG.debug("REST request to save Film : {}", film);
        if (film.getId() != null) {
            throw new BadRequestAlertException("A new film cannot already have an ID", ENTITY_NAME, "idexists");
        }
        film = filmRepository.save(film);
        filmSearchRepository.index(film);
        return ResponseEntity.created(new URI("/api/film/" + film.getId()))
            .headers(HeaderUtil.createEntityCreationAlert(applicationName, false, ENTITY_NAME, film.getId().toString()))
            .body(film);
    }

    /**
     * {@code PUT  /films/:id} : Updates an existing film.
     *
     * @param id the id of the film to save.
     * @param film the film to update.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the updated film,
     * or with status {@code 400 (Bad Request)} if the film is not valid,
     * or with status {@code 500 (Internal Server Error)} if the film couldn't be updated.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PutMapping("/{id}")
    public ResponseEntity<Film> updateFilm(@PathVariable(value = "id", required = false) final Long id, @Valid @RequestBody Film film)
        throws URISyntaxException {
        LOG.debug("REST request to update Film : {}, {}", id, film);
        if (film.getId() == null) {
            throw new BadRequestAlertException("Invalid id", ENTITY_NAME, "idnull");
        }
        if (!Objects.equals(id, film.getId())) {
            throw new BadRequestAlertException("Invalid ID", ENTITY_NAME, "idinvalid");
        }

        if (!filmRepository.existsById(id)) {
            throw new BadRequestAlertException("Entity not found", ENTITY_NAME, "idnotfound");
        }

        film = filmRepository.save(film);
        filmSearchRepository.index(film);
        return ResponseEntity.ok()
            .headers(HeaderUtil.createEntityUpdateAlert(applicationName, false, ENTITY_NAME, film.getId().toString()))
            .body(film);
    }

    /**
     * {@code PATCH  /films/:id} : Partial updates given fields of an existing film, field will ignore if it is null
     *
     * @param id the id of the film to save.
     * @param film the film to update.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the updated film,
     * or with status {@code 400 (Bad Request)} if the film is not valid,
     * or with status {@code 404 (Not Found)} if the film is not found,
     * or with status {@code 500 (Internal Server Error)} if the film couldn't be updated.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PatchMapping(value = "/{id}", consumes = { "application/json", "application/merge-patch+json" })
    public ResponseEntity<Film> partialUpdateFilm(
        @PathVariable(value = "id", required = false) final Long id,
        @NotNull @RequestBody Film film
    ) throws URISyntaxException {
        LOG.debug("REST request to partially update Film : {}, {}", id, film);
        if (film.getId() == null) {
            throw new BadRequestAlertException("Invalid id", ENTITY_NAME, "idnull");
        }
        if (!Objects.equals(id, film.getId())) {
            throw new BadRequestAlertException("Invalid ID", ENTITY_NAME, "idinvalid");
        }

        if (!filmRepository.existsById(id)) {
            throw new BadRequestAlertException("Entity not found", ENTITY_NAME, "idnotfound");
        }

        Optional<Film> result = filmRepository
            .findById(film.getId())
            .map(existingFilm -> {
                updateIfPresent(existingFilm::setTitre, film.getTitre());
                updateIfPresent(existingFilm::setDescription, film.getDescription());
                updateIfPresent(existingFilm::setDuree, film.getDuree());
                updateIfPresent(existingFilm::setDateSortie, film.getDateSortie());
                updateIfPresent(existingFilm::setGenre, film.getGenre());

                return existingFilm;
            })
            .map(filmRepository::save)
            .map(savedFilm -> {
                filmSearchRepository.index(savedFilm);
                return savedFilm;
            });

        return ResponseUtil.wrapOrNotFound(
            result,
            HeaderUtil.createEntityUpdateAlert(applicationName, false, ENTITY_NAME, film.getId().toString())
        );
    }

    /**
     * {@code GET  /films} : get all the Films.
     *
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and the list of Films in body.
     */
    @GetMapping("")
    public List<Film> getAllFilms() {
        LOG.debug("REST request to get all Films");
        return filmRepository.findAll();
    }

    /**
     * {@code GET  /film/:id} : get the "id" film.
     *
     * @param id the id of the film to retrieve.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the film, or with status {@code 404 (Not Found)}.
     */
    @GetMapping("/{id}")
    public ResponseEntity<Film> getFilm(@PathVariable("id") Long id) {
        LOG.debug("REST request to get Film : {}", id);
        Optional<Film> film = filmRepository.findById(id);
        return ResponseUtil.wrapOrNotFound(film);
    }

    /**
     * {@code GET  /film/:id} : get the "id" film.
     *
     * @param titre the title of the film to retrieve.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the film, or with status {@code 404 (Not Found)}.
     */
    @GetMapping("/_search/titre/{titre}") // /_search/titre/{titre}
    public List<Film> searchByTitre(@PathVariable String titre) {
        // LOG.debug("REST request to search by titre : {}", titre);
        // Optional<List<Film>> film = filmRepository.searchByTitre(titre);
        return filmSearchRepository.searchByTitre(titre); // ResponseUtil.wrapOrNotFound(film);
    }

    @GetMapping("/_search/filters")
    public List<Film> searchFilmsByFilters(
        @RequestParam(name = "titre", required = false) String titre,
        @RequestParam(name = "genre", required = false) String genre
    ) {
        LOG.debug("REST request to search Films by titre : {} and genre : {}", titre, genre);
        return filmSearchRepository.searchByTitreAndGenre(titre, genre);
    }

    /**
     * {@code DELETE  /films/:id} : delete the "id" film.
     *
     * @param id the id of the film to delete.
     * @return the {@link ResponseEntity} with status {@code 204 (NO_CONTENT)}.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteFilm(@PathVariable("id") Long id) {
        LOG.debug("REST request to delete Film : {}", id);
        filmRepository.deleteById(id);
        filmSearchRepository.deleteFromIndexById(id);
        return ResponseEntity.noContent()
            .headers(HeaderUtil.createEntityDeletionAlert(applicationName, false, ENTITY_NAME, id.toString()))
            .build();
    }

    /**
     * {@code SEARCH  /film/_search?query=:query} : search for the film corresponding
     * to the query.
     *
     * @param query the query of the film search.
     * @return the result of the search.
     */
    @GetMapping("/_search")
    public List<Film> searchFilms(@RequestParam("query") String query) {
        LOG.debug("REST request to search Films for query {}", query);
        try {
            return StreamSupport.stream(filmSearchRepository.search(query).spliterator(), false).toList();
        } catch (RuntimeException e) {
            throw ElasticsearchExceptionMapper.mapException(e);
        }
    }

    private <T> void updateIfPresent(Consumer<T> setter, T value) {
        if (value != null) {
            setter.accept(value);
        }
    }
}
