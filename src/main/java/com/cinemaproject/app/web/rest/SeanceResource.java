package com.cinemaproject.app.web.rest;

import com.cinemaproject.app.domain.Seance;
import com.cinemaproject.app.repository.PlaceRepository;
import com.cinemaproject.app.repository.SeanceRepository;
import com.cinemaproject.app.repository.TicketRepository;
import com.cinemaproject.app.repository.search.SeanceSearchRepository;
import com.cinemaproject.app.service.dto.PlaceDisponibiliteDTO;
import com.cinemaproject.app.service.dto.SeanceScheduledDTO;
import com.cinemaproject.app.web.rest.errors.BadRequestAlertException;
import com.cinemaproject.app.web.rest.errors.ElasticsearchExceptionMapper;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import java.net.URI;
import java.net.URISyntaxException;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.function.Consumer;
import java.util.stream.Collectors;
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
 * REST controller for managing {@link com.cinemaproject.app.domain.Seance}.
 */
@RestController
@RequestMapping("/api/seances")
@Transactional(rollbackFor = Exception.class)
public class SeanceResource {

    private static final Logger LOG = LoggerFactory.getLogger(SeanceResource.class);

    private static final String ENTITY_NAME = "seance";

    @Value("${jhipster.clientApp.name:cinemaProject}")
    private String applicationName;

    private final SeanceRepository seanceRepository;

    private final SeanceSearchRepository seanceSearchRepository;

    private final TicketRepository ticketRepository;

    private final PlaceRepository placeRepository;

    public SeanceResource(
        SeanceRepository seanceRepository,
        SeanceSearchRepository seanceSearchRepository,
        TicketRepository ticketRepository,
        PlaceRepository placeRepository
    ) {
        this.seanceRepository = seanceRepository;
        this.seanceSearchRepository = seanceSearchRepository;
        this.ticketRepository = ticketRepository;
        this.placeRepository = placeRepository;
    }

    /**
     * {@code POST  /seances} : Create a new seance.
     *
     * @param seance the seance to create.
     * @return the {@link ResponseEntity} with status {@code 201 (Created)} and with body the new seance, or with status {@code 400 (Bad Request)} if the seance already has an ID.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PostMapping("")
    public ResponseEntity<Seance> createSeance(@Valid @RequestBody Seance seance) throws URISyntaxException {
        LOG.debug("REST request to save Seance : {}", seance);
        if (seance.getId() != null) {
            throw new BadRequestAlertException("A new seance cannot already have an ID", ENTITY_NAME, "idexists");
        }
        seance = seanceRepository.save(seance);
        seanceSearchRepository.index(seance);
        return ResponseEntity.created(new URI("/api/seances/" + seance.getId()))
            .headers(HeaderUtil.createEntityCreationAlert(applicationName, false, ENTITY_NAME, seance.getId().toString()))
            .body(seance);
    }

    /**
     * {@code PUT  /seances/:id} : Updates an existing seance.
     *
     * @param id the id of the seance to save.
     * @param seance the seance to update.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the updated seance,
     * or with status {@code 400 (Bad Request)} if the seance is not valid,
     * or with status {@code 500 (Internal Server Error)} if the seance couldn't be updated.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PutMapping("/{id}")
    public ResponseEntity<Seance> updateSeance(
        @PathVariable(value = "id", required = false) final Long id,
        @Valid @RequestBody Seance seance
    ) throws URISyntaxException {
        LOG.debug("REST request to update Seance : {}, {}", id, seance);
        if (seance.getId() == null) {
            throw new BadRequestAlertException("Invalid id", ENTITY_NAME, "idnull");
        }
        if (!Objects.equals(id, seance.getId())) {
            throw new BadRequestAlertException("Invalid ID", ENTITY_NAME, "idinvalid");
        }

        if (!seanceRepository.existsById(id)) {
            throw new BadRequestAlertException("Entity not found", ENTITY_NAME, "idnotfound");
        }

        seance = seanceRepository.save(seance);
        seanceSearchRepository.index(seance);
        return ResponseEntity.ok()
            .headers(HeaderUtil.createEntityUpdateAlert(applicationName, false, ENTITY_NAME, seance.getId().toString()))
            .body(seance);
    }

    /**
     * {@code PATCH  /seances/:id} : Partial updates given fields of an existing seance, field will ignore if it is null
     *
     * @param id the id of the seance to save.
     * @param seance the seance to update.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the updated seance,
     * or with status {@code 400 (Bad Request)} if the seance is not valid,
     * or with status {@code 404 (Not Found)} if the seance is not found,
     * or with status {@code 500 (Internal Server Error)} if the seance couldn't be updated.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PatchMapping(value = "/{id}", consumes = { "application/json", "application/merge-patch+json" })
    public ResponseEntity<Seance> partialUpdateSeance(
        @PathVariable(value = "id", required = false) final Long id,
        @NotNull @RequestBody Seance seance
    ) throws URISyntaxException {
        LOG.debug("REST request to partially update Seance : {}, {}", id, seance);
        if (seance.getId() == null) {
            throw new BadRequestAlertException("Invalid id", ENTITY_NAME, "idnull");
        }
        if (!Objects.equals(id, seance.getId())) {
            throw new BadRequestAlertException("Invalid ID", ENTITY_NAME, "idinvalid");
        }

        if (!seanceRepository.existsById(id)) {
            throw new BadRequestAlertException("Entity not found", ENTITY_NAME, "idnotfound");
        }

        Optional<Seance> result = seanceRepository
            .findById(seance.getId())
            .map(existingSeance -> {
                updateIfPresent(existingSeance::setDate, seance.getDate());
                updateIfPresent(existingSeance::setCreneau, seance.getCreneau());
                updateIfPresent(existingSeance::setPrix, seance.getPrix());
                updateIfPresent(existingSeance::setStatut, seance.getStatut());

                return existingSeance;
            })
            .map(seanceRepository::save)
            .map(savedSeance -> {
                seanceSearchRepository.index(savedSeance);
                return savedSeance;
            });

        return ResponseUtil.wrapOrNotFound(
            result,
            HeaderUtil.createEntityUpdateAlert(applicationName, false, ENTITY_NAME, seance.getId().toString())
        );
    }

    private List<SeanceScheduledDTO> toScheduledDTOs(List<Seance> seances) {
        if (seances.isEmpty()) {
            return List.of();
        }

        long totalPlaces = placeRepository.count();

        List<Long> seanceIds = seances.stream().map(Seance::getId).toList();

        Map<Long, Long> ticketsParSeance = ticketRepository
            .countTicketsBySeanceIds(seanceIds)
            .stream()
            .collect(Collectors.toMap(row -> (Long) row[0], row -> (Long) row[1]));

        return seances
            .stream()
            .map(seance -> {
                SeanceScheduledDTO dto = new SeanceScheduledDTO();

                dto.setId(seance.getId());
                dto.setDate(seance.getDate());
                dto.setCreneau(seance.getCreneau());
                dto.setPrix(seance.getPrix());
                dto.setStatut(seance.getStatut());
                dto.setFilm(seance.getFilm());

                long nombreTickets = ticketsParSeance.getOrDefault(seance.getId(), 0L);

                dto.setPlacesRestantes(Math.max(0L, totalPlaces - nombreTickets));

                return dto;
            })
            .toList();
    }

    /**
     * {@code GET  /seances} : get all the Seances.
     *
     * @param eagerload flag to eager load entities from relationships (This is applicable for many-to-many).
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and the list of Seances in body.
     */
    @GetMapping("")
    public List<Seance> getAllSeances(@RequestParam(name = "eagerload", required = false, defaultValue = "true") boolean eagerload) {
        LOG.debug("REST request to get all Seances");
        if (eagerload) {
            return seanceRepository.findAllWithEagerRelationships();
        } else {
            return seanceRepository.findAll();
        }
    }

    /**
     * {@code GET  /seances/scheduled} : get all the scheduled Seances.
     *
     * @param eagerload flag to eager load entities from relationships.
     * @return the list of scheduled Seances in the body.
     */
    @GetMapping("/scheduled")
    public List<SeanceScheduledDTO> getAllScheduledSeances(
        @RequestParam(name = "eagerload", required = false, defaultValue = "true") boolean eagerload
    ) {
        LOG.debug("REST request to get all scheduled Seances");

        List<Seance> seances;

        if (eagerload) {
            seances = seanceRepository.findAllScheduledWithEagerRelationships();
        } else {
            seances = seanceRepository.findAllScheduled();
        }

        return toScheduledDTOs(seances);
    }

    @GetMapping("/{id}/places")
    public List<PlaceDisponibiliteDTO> getPlacesForSeance(@PathVariable("id") Long id) {
        LOG.debug("REST request to get places for Seance : {}", id);

        if (!seanceRepository.existsById(id)) {
            throw new BadRequestAlertException("Seance not found", ENTITY_NAME, "idnotfound");
        }

        return placeRepository
            .findDisponibilitesBySeanceId(id)
            .stream()
            .map(row -> new PlaceDisponibiliteDTO((Long) row[0], (Integer) row[1], (String) row[2], (Long) row[3] == 0))
            .toList();
    }

    @GetMapping("/{id}/places-restantes")
    public ResponseEntity<Long> getPlacesRestantes(@PathVariable("id") Long id) {
        long totalPlaces = placeRepository.count();
        long nombreTickets = ticketRepository.countBySeanceId(id);

        long placesRestantes = totalPlaces - nombreTickets;

        return ResponseEntity.ok(placesRestantes);
    }

    @GetMapping("/film/{id}")
    public List<SeanceScheduledDTO> getSeancesById(@PathVariable("id") Long id) {
        LOG.debug("REST request to get scheduled Seances for film : {}", id);
        List<Seance> seances = seanceRepository.findAllScheduledById(id);
        return toScheduledDTOs(seances);
    }

    /**
     * {@code GET  /seances/:id} : get the "id" seance.
     *
     * @param id the id of the seance to retrieve.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the seance, or with status {@code 404 (Not Found)}.
     */
    @GetMapping("/{id}")
    public ResponseEntity<Seance> getSeance(@PathVariable("id") Long id) {
        LOG.debug("REST request to get Seance : {}", id);
        Optional<Seance> seance = seanceRepository.findOneWithEagerRelationships(id);
        return ResponseUtil.wrapOrNotFound(seance);
    }

    /**
     * {@code DELETE  /seances/:id} : delete the "id" seance.
     *
     * @param id the id of the seance to delete.
     * @return the {@link ResponseEntity} with status {@code 204 (NO_CONTENT)}.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSeance(@PathVariable("id") Long id) {
        LOG.debug("REST request to delete Seance : {}", id);
        seanceRepository.deleteById(id);
        seanceSearchRepository.deleteFromIndexById(id);
        return ResponseEntity.noContent()
            .headers(HeaderUtil.createEntityDeletionAlert(applicationName, false, ENTITY_NAME, id.toString()))
            .build();
    }

    /**
     * {@code SEARCH  /seances/_search?query=:query} : search for the seance corresponding
     * to the query.
     *
     * @param query the query of the seance search.
     * @return the result of the search.
     */
    @GetMapping("/_search")
    public List<Seance> searchSeances(@RequestParam("query") String query) {
        LOG.debug("REST request to search Seances for query {}", query);
        try {
            return StreamSupport.stream(seanceSearchRepository.search(query).spliterator(), false).toList();
        } catch (RuntimeException e) {
            throw ElasticsearchExceptionMapper.mapException(e);
        }
    }

    /**
     * {@code GET  /seances/upcoming} : get the scheduled Seances of the next days (today included), sorted by date.
     *
     * @param days number of days to cover, between 1 and 31 (default 7).
     * @return the list of scheduled Seances in the body.
     */
    @GetMapping("/upcoming")
    public List<SeanceScheduledDTO> getUpcomingSeances(@RequestParam(name = "days", required = false, defaultValue = "7") int days) {
        int nbJours = Math.min(Math.max(days, 1), 31);
        LocalDate today = LocalDate.now();
        LOG.debug("REST request to get scheduled Seances for the next {} days", nbJours);
        return toScheduledDTOs(seanceRepository.findAllScheduledBetween(today, today.plusDays(nbJours - 1L)));
    }

    private <T> void updateIfPresent(Consumer<T> setter, T value) {
        if (value != null) {
            setter.accept(value);
        }
    }
}
