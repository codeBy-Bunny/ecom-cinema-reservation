package com.cinemaproject.app.web.rest;

import com.cinemaproject.app.domain.Media;
import com.cinemaproject.app.repository.MediaRepository;
import com.cinemaproject.app.repository.search.MediaSearchRepository;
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
 * REST controller for managing {@link com.cinemaproject.app.domain.Media}.
 */
@RestController
@RequestMapping("/api/media")
@Transactional(rollbackFor = Exception.class)
public class MediaResource {

    private static final Logger LOG = LoggerFactory.getLogger(MediaResource.class);

    private static final String ENTITY_NAME = "media";

    @Value("${jhipster.clientApp.name:cinemaProject}")
    private String applicationName;

    private final MediaRepository mediaRepository;

    private final MediaSearchRepository mediaSearchRepository;

    public MediaResource(MediaRepository mediaRepository, MediaSearchRepository mediaSearchRepository) {
        this.mediaRepository = mediaRepository;
        this.mediaSearchRepository = mediaSearchRepository;
    }

    /**
     * {@code POST  /media} : Create a new media.
     *
     * @param media the media to create.
     * @return the {@link ResponseEntity} with status {@code 201 (Created)} and with body the new media, or with status {@code 400 (Bad Request)} if the media already has an ID.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PostMapping("")
    public ResponseEntity<Media> createMedia(@Valid @RequestBody Media media) throws URISyntaxException {
        LOG.debug("REST request to save Media : {}", media);
        if (media.getId() != null) {
            throw new BadRequestAlertException("A new media cannot already have an ID", ENTITY_NAME, "idexists");
        }
        media = mediaRepository.save(media);
        mediaSearchRepository.index(media);
        return ResponseEntity.created(new URI("/api/media/" + media.getId()))
            .headers(HeaderUtil.createEntityCreationAlert(applicationName, false, ENTITY_NAME, media.getId().toString()))
            .body(media);
    }

    /**
     * {@code PUT  /media/:id} : Updates an existing media.
     *
     * @param id the id of the media to save.
     * @param media the media to update.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the updated media,
     * or with status {@code 400 (Bad Request)} if the media is not valid,
     * or with status {@code 500 (Internal Server Error)} if the media couldn't be updated.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PutMapping("/{id}")
    public ResponseEntity<Media> updateMedia(@PathVariable(value = "id", required = false) final Long id, @Valid @RequestBody Media media)
        throws URISyntaxException {
        LOG.debug("REST request to update Media : {}, {}", id, media);
        if (media.getId() == null) {
            throw new BadRequestAlertException("Invalid id", ENTITY_NAME, "idnull");
        }
        if (!Objects.equals(id, media.getId())) {
            throw new BadRequestAlertException("Invalid ID", ENTITY_NAME, "idinvalid");
        }

        if (!mediaRepository.existsById(id)) {
            throw new BadRequestAlertException("Entity not found", ENTITY_NAME, "idnotfound");
        }

        media = mediaRepository.save(media);
        mediaSearchRepository.index(media);
        return ResponseEntity.ok()
            .headers(HeaderUtil.createEntityUpdateAlert(applicationName, false, ENTITY_NAME, media.getId().toString()))
            .body(media);
    }

    /**
     * {@code PATCH  /media/:id} : Partial updates given fields of an existing media, field will ignore if it is null
     *
     * @param id the id of the media to save.
     * @param media the media to update.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the updated media,
     * or with status {@code 400 (Bad Request)} if the media is not valid,
     * or with status {@code 404 (Not Found)} if the media is not found,
     * or with status {@code 500 (Internal Server Error)} if the media couldn't be updated.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PatchMapping(value = "/{id}", consumes = { "application/json", "application/merge-patch+json" })
    public ResponseEntity<Media> partialUpdateMedia(
        @PathVariable(value = "id", required = false) final Long id,
        @NotNull @RequestBody Media media
    ) throws URISyntaxException {
        LOG.debug("REST request to partially update Media : {}, {}", id, media);
        if (media.getId() == null) {
            throw new BadRequestAlertException("Invalid id", ENTITY_NAME, "idnull");
        }
        if (!Objects.equals(id, media.getId())) {
            throw new BadRequestAlertException("Invalid ID", ENTITY_NAME, "idinvalid");
        }

        if (!mediaRepository.existsById(id)) {
            throw new BadRequestAlertException("Entity not found", ENTITY_NAME, "idnotfound");
        }

        Optional<Media> result = mediaRepository
            .findById(media.getId())
            .map(existingMedia -> {
                updateIfPresent(existingMedia::setUrl, media.getUrl());
                updateIfPresent(existingMedia::setTitre, media.getTitre());
                updateIfPresent(existingMedia::setOrdre, media.getOrdre());
                updateIfPresent(existingMedia::setPrincipal, media.getPrincipal());
                updateIfPresent(existingMedia::setType, media.getType());

                return existingMedia;
            })
            .map(mediaRepository::save)
            .map(savedMedia -> {
                mediaSearchRepository.index(savedMedia);
                return savedMedia;
            });

        return ResponseUtil.wrapOrNotFound(
            result,
            HeaderUtil.createEntityUpdateAlert(applicationName, false, ENTITY_NAME, media.getId().toString())
        );
    }

    /**
     * {@code GET  /media} : get all the Media.
     *
     * @param eagerload flag to eager load entities from relationships (This is applicable for many-to-many).
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and the list of Media in body.
     */
    @GetMapping("")
    public List<Media> getAllMedias(@RequestParam(name = "eagerload", required = false, defaultValue = "true") boolean eagerload) {
        LOG.debug("REST request to get all Medias");
        if (eagerload) {
            return mediaRepository.findAllWithEagerRelationships();
        } else {
            return mediaRepository.findAll();
        }
    }

    /**
     * {@code GET  /media/:id} : get the "id" media.
     *
     * @param id the id of the media to retrieve.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the media, or with status {@code 404 (Not Found)}.
     */
    @GetMapping("/{id}")
    public ResponseEntity<Media> getMedia(@PathVariable("id") Long id) {
        LOG.debug("REST request to get Media : {}", id);
        Optional<Media> media = mediaRepository.findOneWithEagerRelationships(id);
        return ResponseUtil.wrapOrNotFound(media);
    }

    /**
     * {@code DELETE  /media/:id} : delete the "id" media.
     *
     * @param id the id of the media to delete.
     * @return the {@link ResponseEntity} with status {@code 204 (NO_CONTENT)}.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMedia(@PathVariable("id") Long id) {
        LOG.debug("REST request to delete Media : {}", id);
        mediaRepository.deleteById(id);
        mediaSearchRepository.deleteFromIndexById(id);
        return ResponseEntity.noContent()
            .headers(HeaderUtil.createEntityDeletionAlert(applicationName, false, ENTITY_NAME, id.toString()))
            .build();
    }

    /**
     * {@code SEARCH  /media/_search?query=:query} : search for the media corresponding
     * to the query.
     *
     * @param query the query of the media search.
     * @return the result of the search.
     */
    @GetMapping("/_search")
    public List<Media> searchMedias(@RequestParam("query") String query) {
        LOG.debug("REST request to search Medias for query {}", query);
        try {
            return StreamSupport.stream(mediaSearchRepository.search(query).spliterator(), false).toList();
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
