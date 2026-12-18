package com.cinemaproject.app.web.rest;

import static com.cinemaproject.app.domain.SeanceAsserts.*;
import static com.cinemaproject.app.web.rest.TestUtil.createUpdateProxyForBean;
import static com.cinemaproject.app.web.rest.TestUtil.sameNumber;
import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;
import static org.hamcrest.Matchers.hasItem;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.cinemaproject.app.IntegrationTest;
import com.cinemaproject.app.domain.Film;
import com.cinemaproject.app.domain.Seance;
import com.cinemaproject.app.domain.enumeration.Creneau;
import com.cinemaproject.app.domain.enumeration.StatutSeance;
import com.cinemaproject.app.repository.SeanceRepository;
import com.cinemaproject.app.repository.search.SeanceSearchRepository;
import jakarta.persistence.EntityManager;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicLong;
import org.assertj.core.util.IterableUtil;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.data.domain.Pageable;
import org.springframework.data.util.Streamable;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;

/**
 * Integration tests for the {@link SeanceResource} REST controller.
 */
@IntegrationTest
@ExtendWith(MockitoExtension.class)
@AutoConfigureMockMvc
@WithMockUser
class SeanceResourceIT {

    private static final LocalDate DEFAULT_DATE = LocalDate.ofEpochDay(0L);
    private static final LocalDate UPDATED_DATE = LocalDate.parse("2026-10-09");

    private static final Creneau DEFAULT_CRENEAU = Creneau.C10H00;
    private static final Creneau UPDATED_CRENEAU = Creneau.C14H00;

    private static final BigDecimal DEFAULT_PRIX = new BigDecimal(1);
    private static final BigDecimal UPDATED_PRIX = new BigDecimal(2);

    private static final StatutSeance DEFAULT_STATUT = StatutSeance.PROGRAMMEE;
    private static final StatutSeance UPDATED_STATUT = StatutSeance.ANNULEE;

    private static final String ENTITY_API_URL = "/api/seances";
    private static final String ENTITY_API_URL_ID = ENTITY_API_URL + "/{id}";
    private static final String ENTITY_SEARCH_API_URL = "/api/seances/_search";

    private static final Random random = new Random();
    private static final AtomicLong longCount = new AtomicLong(random.nextInt() + 2L * Integer.MAX_VALUE);

    @Autowired
    private ObjectMapper om;

    @Autowired
    private SeanceRepository seanceRepository;

    @Mock
    private SeanceRepository seanceRepositoryMock;

    @Autowired
    private SeanceSearchRepository seanceSearchRepository;

    @Autowired
    private EntityManager em;

    @Autowired
    private MockMvc restSeanceMockMvc;

    private Seance seance;

    private Seance insertedSeance;

    /**
     * Create an entity for this test.
     *
     * This is a static method, as tests for other entities might also need it,
     * if they test an entity which requires the current entity.
     */
    public static Seance createEntity(EntityManager em) {
        Seance seance = new Seance().date(DEFAULT_DATE).creneau(DEFAULT_CRENEAU).prix(DEFAULT_PRIX).statut(DEFAULT_STATUT);
        // Add required entity
        Film film;
        if (TestUtil.findAll(em, Film.class).isEmpty()) {
            film = FilmResourceIT.createEntity();
            em.persist(film);
            em.flush();
        } else {
            film = TestUtil.findAll(em, Film.class).getFirst();
        }
        seance.setFilm(film);
        return seance;
    }

    /**
     * Create an updated entity for this test.
     *
     * This is a static method, as tests for other entities might also need it,
     * if they test an entity which requires the current entity.
     */
    public static Seance createUpdatedEntity(EntityManager em) {
        Seance updatedSeance = new Seance().date(UPDATED_DATE).creneau(UPDATED_CRENEAU).prix(UPDATED_PRIX).statut(UPDATED_STATUT);
        // Add required entity
        Film film;
        if (TestUtil.findAll(em, Film.class).isEmpty()) {
            film = FilmResourceIT.createUpdatedEntity();
            em.persist(film);
            em.flush();
        } else {
            film = TestUtil.findAll(em, Film.class).getFirst();
        }
        updatedSeance.setFilm(film);
        return updatedSeance;
    }

    @BeforeEach
    void initTest() {
        seance = createEntity(em);
    }

    @AfterEach
    void cleanup() {
        if (insertedSeance != null) {
            seanceRepository.delete(insertedSeance);
            seanceSearchRepository.delete(insertedSeance);
            insertedSeance = null;
        }
    }

    @Test
    @Transactional
    void createSeance() throws Exception {
        long databaseSizeBeforeCreate = getRepositoryCount();
        int searchDatabaseSizeBefore = IterableUtil.sizeOf(seanceSearchRepository.findAll());
        // Create the Seance
        var returnedSeance = om.readValue(
            restSeanceMockMvc
                .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(seance)))
                .andExpect(status().isCreated())
                .andReturn()
                .getResponse()
                .getContentAsString(),
            Seance.class
        );

        // Validate the Seance in the database
        assertIncrementedRepositoryCount(databaseSizeBeforeCreate);
        assertSeanceUpdatableFieldsEquals(returnedSeance, getPersistedSeance(returnedSeance));

        await()
            .atMost(5, TimeUnit.SECONDS)
            .untilAsserted(() -> {
                int searchDatabaseSizeAfter = IterableUtil.sizeOf(seanceSearchRepository.findAll());
                assertThat(searchDatabaseSizeAfter).isEqualTo(searchDatabaseSizeBefore + 1);
            });

        insertedSeance = returnedSeance;
    }

    @Test
    @Transactional
    void createSeanceWithExistingId() throws Exception {
        // Create the Seance with an existing ID
        seance.setId(1L);

        long databaseSizeBeforeCreate = getRepositoryCount();
        int searchDatabaseSizeBefore = IterableUtil.sizeOf(seanceSearchRepository.findAll());

        // An entity with an existing ID cannot be created, so this API call must fail
        restSeanceMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(seance)))
            .andExpect(status().isBadRequest());

        // Validate the Seance in the database
        assertSameRepositoryCount(databaseSizeBeforeCreate);
        int searchDatabaseSizeAfter = IterableUtil.sizeOf(seanceSearchRepository.findAll());
        assertThat(searchDatabaseSizeAfter).isEqualTo(searchDatabaseSizeBefore);
    }

    @Test
    @Transactional
    void checkDateIsRequired() throws Exception {
        long databaseSizeBeforeTest = getRepositoryCount();
        int searchDatabaseSizeBefore = IterableUtil.sizeOf(seanceSearchRepository.findAll());
        // set the field null
        seance.setDate(null);

        // Create the Seance, which fails.

        restSeanceMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(seance)))
            .andExpect(status().isBadRequest());

        assertSameRepositoryCount(databaseSizeBeforeTest);

        int searchDatabaseSizeAfter = IterableUtil.sizeOf(seanceSearchRepository.findAll());
        assertThat(searchDatabaseSizeAfter).isEqualTo(searchDatabaseSizeBefore);
    }

    @Test
    @Transactional
    void checkCreneauIsRequired() throws Exception {
        long databaseSizeBeforeTest = getRepositoryCount();
        int searchDatabaseSizeBefore = IterableUtil.sizeOf(seanceSearchRepository.findAll());
        // set the field null
        seance.setCreneau(null);

        // Create the Seance, which fails.

        restSeanceMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(seance)))
            .andExpect(status().isBadRequest());

        assertSameRepositoryCount(databaseSizeBeforeTest);

        int searchDatabaseSizeAfter = IterableUtil.sizeOf(seanceSearchRepository.findAll());
        assertThat(searchDatabaseSizeAfter).isEqualTo(searchDatabaseSizeBefore);
    }

    @Test
    @Transactional
    void checkPrixIsRequired() throws Exception {
        long databaseSizeBeforeTest = getRepositoryCount();
        int searchDatabaseSizeBefore = IterableUtil.sizeOf(seanceSearchRepository.findAll());
        // set the field null
        seance.setPrix(null);

        // Create the Seance, which fails.

        restSeanceMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(seance)))
            .andExpect(status().isBadRequest());

        assertSameRepositoryCount(databaseSizeBeforeTest);

        int searchDatabaseSizeAfter = IterableUtil.sizeOf(seanceSearchRepository.findAll());
        assertThat(searchDatabaseSizeAfter).isEqualTo(searchDatabaseSizeBefore);
    }

    @Test
    @Transactional
    void checkStatutIsRequired() throws Exception {
        long databaseSizeBeforeTest = getRepositoryCount();
        int searchDatabaseSizeBefore = IterableUtil.sizeOf(seanceSearchRepository.findAll());
        // set the field null
        seance.setStatut(null);

        // Create the Seance, which fails.

        restSeanceMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(seance)))
            .andExpect(status().isBadRequest());

        assertSameRepositoryCount(databaseSizeBeforeTest);

        int searchDatabaseSizeAfter = IterableUtil.sizeOf(seanceSearchRepository.findAll());
        assertThat(searchDatabaseSizeAfter).isEqualTo(searchDatabaseSizeBefore);
    }

    @Test
    @Transactional
    void getAllSeances() throws Exception {
        // Initialize the database
        insertedSeance = seanceRepository.saveAndFlush(seance);

        // Get all the seanceList
        restSeanceMockMvc
            .perform(get(ENTITY_API_URL + "?sort=id,desc"))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON_VALUE))
            .andExpect(jsonPath("$.[*].id").value(hasItem(seance.getId().intValue())))
            .andExpect(jsonPath("$.[*].date").value(hasItem(DEFAULT_DATE.toString())))
            .andExpect(jsonPath("$.[*].creneau").value(hasItem(DEFAULT_CRENEAU.toString())))
            .andExpect(jsonPath("$.[*].prix").value(hasItem(sameNumber(DEFAULT_PRIX))))
            .andExpect(jsonPath("$.[*].statut").value(hasItem(DEFAULT_STATUT.toString())));
    }

    @SuppressWarnings({ "unchecked" })
    void getAllSeancesWithEagerRelationshipsIsEnabled() throws Exception {
        when(seanceRepositoryMock.findAllWithEagerRelationships()).thenReturn(new ArrayList<>());

        restSeanceMockMvc.perform(get(ENTITY_API_URL + "?eagerload=true")).andExpect(status().isOk());

        verify(seanceRepositoryMock, times(1)).findAllWithEagerRelationships();
    }

    @SuppressWarnings({ "unchecked" })
    void getAllSeancesWithEagerRelationshipsIsNotEnabled() throws Exception {
        when(seanceRepositoryMock.findAllWithEagerRelationships()).thenReturn(new ArrayList<>());

        restSeanceMockMvc.perform(get(ENTITY_API_URL + "?eagerload=false")).andExpect(status().isOk());
        verify(seanceRepositoryMock, times(1)).findAll(any(Pageable.class));
    }

    @Test
    @Transactional
    void getSeance() throws Exception {
        // Initialize the database
        insertedSeance = seanceRepository.saveAndFlush(seance);

        // Get the seance
        restSeanceMockMvc
            .perform(get(ENTITY_API_URL_ID, seance.getId()))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON_VALUE))
            .andExpect(jsonPath("$.id").value(seance.getId().intValue()))
            .andExpect(jsonPath("$.date").value(DEFAULT_DATE.toString()))
            .andExpect(jsonPath("$.creneau").value(DEFAULT_CRENEAU.toString()))
            .andExpect(jsonPath("$.prix").value(sameNumber(DEFAULT_PRIX)))
            .andExpect(jsonPath("$.statut").value(DEFAULT_STATUT.toString()));
    }

    @Test
    @Transactional
    void getNonExistingSeance() throws Exception {
        // Get the seance
        restSeanceMockMvc.perform(get(ENTITY_API_URL_ID, Long.MAX_VALUE)).andExpect(status().isNotFound());
    }

    @Test
    @Transactional
    void putExistingSeance() throws Exception {
        // Initialize the database
        insertedSeance = seanceRepository.saveAndFlush(seance);

        long databaseSizeBeforeUpdate = getRepositoryCount();
        seanceSearchRepository.save(seance);
        int searchDatabaseSizeBefore = IterableUtil.sizeOf(seanceSearchRepository.findAll());

        // Update the seance
        Seance updatedSeance = seanceRepository.findById(seance.getId()).orElseThrow();
        // Disconnect from session so that the updates on updatedSeance are not directly saved in db
        em.detach(updatedSeance);
        updatedSeance.date(UPDATED_DATE).creneau(UPDATED_CRENEAU).prix(UPDATED_PRIX).statut(UPDATED_STATUT);

        restSeanceMockMvc
            .perform(
                put(ENTITY_API_URL_ID, updatedSeance.getId())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(om.writeValueAsBytes(updatedSeance))
            )
            .andExpect(status().isOk());

        // Validate the Seance in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        assertPersistedSeanceToMatchAllProperties(updatedSeance);

        await()
            .atMost(5, TimeUnit.SECONDS)
            .untilAsserted(() -> {
                int searchDatabaseSizeAfter = IterableUtil.sizeOf(seanceSearchRepository.findAll());
                assertThat(searchDatabaseSizeAfter).isEqualTo(searchDatabaseSizeBefore);
                List<Seance> seanceSearchList = Streamable.of(seanceSearchRepository.findAll()).toList();
                Seance testSeanceSearch = seanceSearchList.get(searchDatabaseSizeAfter - 1);

                assertSeanceAllPropertiesEquals(testSeanceSearch, updatedSeance);
            });
    }

    @Test
    @Transactional
    void putNonExistingSeance() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        int searchDatabaseSizeBefore = IterableUtil.sizeOf(seanceSearchRepository.findAll());
        seance.setId(longCount.incrementAndGet());

        // If the entity doesn't have an ID, it will throw BadRequestAlertException
        restSeanceMockMvc
            .perform(put(ENTITY_API_URL_ID, seance.getId()).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(seance)))
            .andExpect(status().isBadRequest());

        // Validate the Seance in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        int searchDatabaseSizeAfter = IterableUtil.sizeOf(seanceSearchRepository.findAll());
        assertThat(searchDatabaseSizeAfter).isEqualTo(searchDatabaseSizeBefore);
    }

    @Test
    @Transactional
    void putWithIdMismatchSeance() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        int searchDatabaseSizeBefore = IterableUtil.sizeOf(seanceSearchRepository.findAll());
        seance.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restSeanceMockMvc
            .perform(
                put(ENTITY_API_URL_ID, longCount.incrementAndGet())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(om.writeValueAsBytes(seance))
            )
            .andExpect(status().isBadRequest());

        // Validate the Seance in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        int searchDatabaseSizeAfter = IterableUtil.sizeOf(seanceSearchRepository.findAll());
        assertThat(searchDatabaseSizeAfter).isEqualTo(searchDatabaseSizeBefore);
    }

    @Test
    @Transactional
    void putWithMissingIdPathParamSeance() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        int searchDatabaseSizeBefore = IterableUtil.sizeOf(seanceSearchRepository.findAll());
        seance.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restSeanceMockMvc
            .perform(put(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(seance)))
            .andExpect(status().isMethodNotAllowed());

        // Validate the Seance in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        int searchDatabaseSizeAfter = IterableUtil.sizeOf(seanceSearchRepository.findAll());
        assertThat(searchDatabaseSizeAfter).isEqualTo(searchDatabaseSizeBefore);
    }

    @Test
    @Transactional
    void partialUpdateSeanceWithPatch() throws Exception {
        // Initialize the database
        insertedSeance = seanceRepository.saveAndFlush(seance);

        long databaseSizeBeforeUpdate = getRepositoryCount();

        // Update the seance using partial update
        Seance partialUpdatedSeance = new Seance();
        partialUpdatedSeance.setId(seance.getId());

        partialUpdatedSeance.creneau(UPDATED_CRENEAU).statut(UPDATED_STATUT);

        restSeanceMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, partialUpdatedSeance.getId())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(partialUpdatedSeance))
            )
            .andExpect(status().isOk());

        // Validate the Seance in the database

        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        assertSeanceUpdatableFieldsEquals(createUpdateProxyForBean(partialUpdatedSeance, seance), getPersistedSeance(seance));
    }

    @Test
    @Transactional
    void fullUpdateSeanceWithPatch() throws Exception {
        // Initialize the database
        insertedSeance = seanceRepository.saveAndFlush(seance);

        long databaseSizeBeforeUpdate = getRepositoryCount();

        // Update the seance using partial update
        Seance partialUpdatedSeance = new Seance();
        partialUpdatedSeance.setId(seance.getId());

        partialUpdatedSeance.date(UPDATED_DATE).creneau(UPDATED_CRENEAU).prix(UPDATED_PRIX).statut(UPDATED_STATUT);

        restSeanceMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, partialUpdatedSeance.getId())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(partialUpdatedSeance))
            )
            .andExpect(status().isOk());

        // Validate the Seance in the database

        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        assertSeanceUpdatableFieldsEquals(partialUpdatedSeance, getPersistedSeance(partialUpdatedSeance));
    }

    @Test
    @Transactional
    void patchNonExistingSeance() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        int searchDatabaseSizeBefore = IterableUtil.sizeOf(seanceSearchRepository.findAll());
        seance.setId(longCount.incrementAndGet());

        // If the entity doesn't have an ID, it will throw BadRequestAlertException
        restSeanceMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, seance.getId()).contentType("application/merge-patch+json").content(om.writeValueAsBytes(seance))
            )
            .andExpect(status().isBadRequest());

        // Validate the Seance in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        int searchDatabaseSizeAfter = IterableUtil.sizeOf(seanceSearchRepository.findAll());
        assertThat(searchDatabaseSizeAfter).isEqualTo(searchDatabaseSizeBefore);
    }

    @Test
    @Transactional
    void patchWithIdMismatchSeance() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        int searchDatabaseSizeBefore = IterableUtil.sizeOf(seanceSearchRepository.findAll());
        seance.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restSeanceMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, longCount.incrementAndGet())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(seance))
            )
            .andExpect(status().isBadRequest());

        // Validate the Seance in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        int searchDatabaseSizeAfter = IterableUtil.sizeOf(seanceSearchRepository.findAll());
        assertThat(searchDatabaseSizeAfter).isEqualTo(searchDatabaseSizeBefore);
    }

    @Test
    @Transactional
    void patchWithMissingIdPathParamSeance() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        int searchDatabaseSizeBefore = IterableUtil.sizeOf(seanceSearchRepository.findAll());
        seance.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restSeanceMockMvc
            .perform(patch(ENTITY_API_URL).contentType("application/merge-patch+json").content(om.writeValueAsBytes(seance)))
            .andExpect(status().isMethodNotAllowed());

        // Validate the Seance in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        int searchDatabaseSizeAfter = IterableUtil.sizeOf(seanceSearchRepository.findAll());
        assertThat(searchDatabaseSizeAfter).isEqualTo(searchDatabaseSizeBefore);
    }

    @Test
    @Transactional
    void deleteSeance() throws Exception {
        // Initialize the database
        insertedSeance = seanceRepository.saveAndFlush(seance);
        seanceRepository.save(seance);
        seanceSearchRepository.save(seance);

        long databaseSizeBeforeDelete = getRepositoryCount();
        int searchDatabaseSizeBefore = IterableUtil.sizeOf(seanceSearchRepository.findAll());
        assertThat(searchDatabaseSizeBefore).isEqualTo(databaseSizeBeforeDelete);

        // Delete the seance
        restSeanceMockMvc
            .perform(delete(ENTITY_API_URL_ID, seance.getId()).accept(MediaType.APPLICATION_JSON))
            .andExpect(status().isNoContent());

        // Validate the database contains one less item
        assertDecrementedRepositoryCount(databaseSizeBeforeDelete);
        int searchDatabaseSizeAfter = IterableUtil.sizeOf(seanceSearchRepository.findAll());
        assertThat(searchDatabaseSizeAfter).isEqualTo(searchDatabaseSizeBefore - 1);
    }

    @Test
    @Transactional
    void searchSeance() throws Exception {
        // Initialize the database
        insertedSeance = seanceRepository.saveAndFlush(seance);
        seanceSearchRepository.save(seance);

        // Search the seance
        restSeanceMockMvc
            .perform(get(ENTITY_SEARCH_API_URL + "?query=id:" + seance.getId()))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON_VALUE))
            .andExpect(jsonPath("$.[*].id").value(hasItem(seance.getId().intValue())))
            .andExpect(jsonPath("$.[*].date").value(hasItem(DEFAULT_DATE.toString())))
            .andExpect(jsonPath("$.[*].creneau").value(hasItem(DEFAULT_CRENEAU.toString())))
            .andExpect(jsonPath("$.[*].prix").value(hasItem(sameNumber(DEFAULT_PRIX))))
            .andExpect(jsonPath("$.[*].statut").value(hasItem(DEFAULT_STATUT.toString())));
    }

    protected long getRepositoryCount() {
        return seanceRepository.count();
    }

    protected void assertIncrementedRepositoryCount(long countBefore) {
        assertThat(countBefore + 1).isEqualTo(getRepositoryCount());
    }

    protected void assertDecrementedRepositoryCount(long countBefore) {
        assertThat(countBefore - 1).isEqualTo(getRepositoryCount());
    }

    protected void assertSameRepositoryCount(long countBefore) {
        assertThat(countBefore).isEqualTo(getRepositoryCount());
    }

    protected Seance getPersistedSeance(Seance seance) {
        return seanceRepository.findById(seance.getId()).orElseThrow();
    }

    protected void assertPersistedSeanceToMatchAllProperties(Seance expectedSeance) {
        assertSeanceAllPropertiesEquals(expectedSeance, getPersistedSeance(expectedSeance));
    }

    protected void assertPersistedSeanceToMatchUpdatableProperties(Seance expectedSeance) {
        assertSeanceAllUpdatablePropertiesEquals(expectedSeance, getPersistedSeance(expectedSeance));
    }
}
