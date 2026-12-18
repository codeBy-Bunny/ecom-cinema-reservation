package com.cinemaproject.app.service;

import static org.junit.jupiter.api.Assertions.*;

import com.cinemaproject.app.IntegrationTest;
import com.cinemaproject.app.domain.Film;
import com.cinemaproject.app.domain.Place;
import com.cinemaproject.app.domain.Reservation;
import com.cinemaproject.app.domain.Seance;
import com.cinemaproject.app.domain.User;
import com.cinemaproject.app.domain.enumeration.Creneau;
import com.cinemaproject.app.domain.enumeration.Genre;
import com.cinemaproject.app.domain.enumeration.StatutSeance;
import com.cinemaproject.app.repository.FilmRepository;
import com.cinemaproject.app.repository.PlaceRepository;
import com.cinemaproject.app.repository.ReservationRepository;
import com.cinemaproject.app.repository.SeanceRepository;
import com.cinemaproject.app.repository.TicketRepository;
import com.cinemaproject.app.repository.UserRepository;
import com.cinemaproject.app.repository.search.ReservationSearchRepository;
import com.cinemaproject.app.repository.search.TicketSearchRepository;
import com.cinemaproject.app.service.dto.CheckoutItemDTO;
import jakarta.persistence.EntityManager;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

@IntegrationTest
@Transactional(propagation = Propagation.NOT_SUPPORTED)
class ReservationConcurrencyIT {

    @MockitoBean
    private PaymentService paymentService;

    @MockitoBean
    private ReservationSearchRepository reservationSearchRepository;

    @MockitoBean
    private TicketSearchRepository ticketSearchRepository;

    @Autowired
    private ReservationService reservationService;

    @Autowired
    private ReservationRepository reservationRepository;

    @Autowired
    private TicketRepository ticketRepository;

    @Autowired
    private SeanceRepository seanceRepository;

    @Autowired
    private PlaceRepository placeRepository;

    @Autowired
    private FilmRepository filmRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PlatformTransactionManager transactionManager;

    @Autowired
    private EntityManager entityManager;

    private ExecutorService executor;

    private Long filmId;
    private Long seanceId;

    private final List<Long> createdPlaceIds = new ArrayList<>();

    private final List<Long> createdUserIds = new ArrayList<>();

    private User client1;
    private User client2;

    // ==========================================
    // PREPARATION DES DONNEES
    // ==========================================

    @BeforeEach
    void setUp() {
        executor = Executors.newFixedThreadPool(2);

        // Creer deux utilisateurs independants
        client1 = createUser("client1");
        client2 = createUser("client2");

        // Creer un film de test
        Film film = new Film();
        film.setTitre("Film test concurrence");
        film.setDescription("Film pour les tests de concurrence");
        film.setDuree(120);
        film.setDateSortie(LocalDate.now());
        film.setGenre(Genre.values()[0]);

        film = filmRepository.saveAndFlush(film);
        filmId = film.getId();

        // Creer une seance future
        Seance seance = new Seance();
        seance.setDate(LocalDate.now().plusDays(30));
        seance.setCreneau(Creneau.C10H00);
        seance.setStatut(StatutSeance.PROGRAMMEE);
        seance.setPrix(new BigDecimal("8.50"));
        seance.setFilm(film);

        seance = seanceRepository.saveAndFlush(seance);
        seanceId = seance.getId();
    }

    // ==========================================
    // TEST 1 : CONCURRENCE SUR UNE PLACE
    // ==========================================

    @Test
    void shouldAllowOnlyOneReservationForSameSeat() throws Exception {
        Long a5 = createPlace("A", 5);

        Reservation reservation = runConcurrentReservations(List.of(a5), List.of(a5), "La place A5 n'est plus disponible");

        assertNotNull(reservation.getId());

        // Un seul ticket existe pour la seance
        assertEquals(1, ticketRepository.countBySeanceId(seanceId));

        // A5 est reservee
        assertTrue(ticketRepository.existsBySeanceIdAndPlaceId(seanceId, a5));

        // Client 1 : une reservation
        assertEquals(1L, countReservations(client1.getId()));

        // Client 2 : aucune reservation
        assertEquals(0L, countReservations(client2.getId()));
    }

    // ==========================================
    // TEST 2 : RESERVATION MULTIPLE ATOMIQUE
    // ==========================================

    @Test
    void shouldRejectEntireReservationWhenOneSeatIsUnavailable() throws Exception {
        Long a1 = createPlace("A", 1);
        Long a2 = createPlace("A", 2);
        Long a3 = createPlace("A", 3);

        // Client 1 demande A1 et A2.
        // Client 2 demande A3 puis A2.
        Reservation reservation = runConcurrentReservations(List.of(a1, a2), List.of(a3, a2), "La place A2 n'est plus disponible");

        // Seulement deux tickets dans toute la seance
        assertEquals(2, ticketRepository.countBySeanceId(seanceId));

        // Les deux tickets appartiennent au client 1
        assertEquals(2, ticketRepository.findByReservationId(reservation.getId()).size());

        // A1 est reservee
        assertTrue(ticketRepository.existsBySeanceIdAndPlaceId(seanceId, a1));

        // A2 est reservee
        assertTrue(ticketRepository.existsBySeanceIdAndPlaceId(seanceId, a2));

        // A3 doit rester disponible
        assertFalse(ticketRepository.existsBySeanceIdAndPlaceId(seanceId, a3));

        // Client 1 : une reservation
        assertEquals(1L, countReservations(client1.getId()));

        // Client 2 : aucune reservation
        assertEquals(0L, countReservations(client2.getId()));
    }

    // ==========================================
    // EXECUTION DES TRANSACTIONS CONCURRENTES
    // ==========================================

    private Reservation runConcurrentReservations(List<Long> firstPlaces, List<Long> secondPlaces, String expectedError) throws Exception {
        List<CheckoutItemDTO> firstItems = createCheckoutItems(firstPlaces);

        List<CheckoutItemDTO> secondItems = createCheckoutItems(secondPlaces);

        CountDownLatch firstLockAcquired = new CountDownLatch(1);

        CountDownLatch allowFirstReservation = new CountDownLatch(1);

        CountDownLatch secondAttemptStarted = new CountDownLatch(1);

        // TRANSACTION 1
        Future<Reservation> tx1 = executor.submit(() -> {
            authenticate(client1.getLogin());

            try {
                TransactionTemplate transaction = new TransactionTemplate(transactionManager);

                return transaction.execute(status -> {
                    // Prendre le verrou pessimiste
                    seanceRepository.findByIdForUpdate(seanceId).orElseThrow();

                    firstLockAcquired.countDown();

                    // Garder volontairement le verrou
                    try {
                        if (!allowFirstReservation.await(15, TimeUnit.SECONDS)) {
                            throw new IllegalStateException("Timeout avant reservation Tx1");
                        }
                    } catch (InterruptedException e) {
                        Thread.currentThread().interrupt();
                        throw new IllegalStateException(e);
                    }

                    // Creer la premiere reservation
                    return reservationService.validateReservation(firstItems);
                });
            } finally {
                SecurityContextHolder.clearContext();
            }
        });

        Future<Reservation> tx2;

        try {
            // Attendre que Tx1 possede le verrou
            assertTrue(firstLockAcquired.await(5, TimeUnit.SECONDS), "Tx1 aurait du prendre le verrou");

            // TRANSACTION 2
            tx2 = executor.submit(() -> {
                authenticate(client2.getLogin());

                try {
                    secondAttemptStarted.countDown();

                    TransactionTemplate transaction = new TransactionTemplate(transactionManager);

                    return transaction.execute(status -> reservationService.validateReservation(secondItems));
                } finally {
                    SecurityContextHolder.clearContext();
                }
            });

            assertTrue(secondAttemptStarted.await(5, TimeUnit.SECONDS));

            Thread.sleep(500);

            // Tx2 ne doit pas terminer avant Tx1
            assertFalse(tx2.isDone(), "Tx2 devrait attendre le verrou");
        } finally {
            // Toujours liberer Tx1
            allowFirstReservation.countDown();
        }

        // Tx1 doit terminer avec succes
        Reservation reservation = tx1.get(15, TimeUnit.SECONDS);

        assertNotNull(reservation);
        assertNotNull(reservation.getId());

        // Tx2 doit echouer
        ExecutionException exception = assertThrows(ExecutionException.class, () -> tx2.get(15, TimeUnit.SECONDS));

        Throwable cause = exception.getCause();

        assertInstanceOf(IllegalStateException.class, cause);

        assertEquals(expectedError, cause.getMessage());

        return reservation;
    }

    // ==========================================
    // METHODES UTILITAIRES
    // ==========================================

    private List<CheckoutItemDTO> createCheckoutItems(List<Long> placeIds) {
        CheckoutItemDTO item = new CheckoutItemDTO();
        item.setSeanceId(seanceId);
        item.setPlaceIds(placeIds);

        return List.of(item);
    }

    private Long createPlace(String rangee, int numero) {
        // Reutiliser une place si elle existe deja
        var existingPlace = placeRepository
            .findAll()
            .stream()
            .filter(place -> rangee.equals(place.getRangee()) && Integer.valueOf(numero).equals(place.getNumero()))
            .findFirst();

        if (existingPlace.isPresent()) {
            return existingPlace.orElseThrow().getId();
        }

        Place place = new Place();
        place.setRangee(rangee);
        place.setNumero(numero);

        place = placeRepository.saveAndFlush(place);

        createdPlaceIds.add(place.getId());

        return place.getId();
    }

    private User createUser(String prefix) {
        String suffix = UUID.randomUUID().toString().substring(0, 12);

        String login = prefix + "-" + suffix;

        User user = new User();
        user.setLogin(login);
        user.setPassword("a".repeat(60));
        user.setActivated(true);
        user.setEmail(login + "@example.com");
        user.setLangKey("fr");

        user = userRepository.saveAndFlush(user);

        createdUserIds.add(user.getId());

        return user;
    }

    private long countReservations(Long userId) {
        TransactionTemplate transaction = new TransactionTemplate(transactionManager);

        return transaction.execute(status ->
            entityManager
                .createQuery(
                    """
                    select count(r)
                    from Reservation r
                    where r.user.id = :userId
                    """,
                    Long.class
                )
                .setParameter("userId", userId)
                .getSingleResult()
        );
    }

    private void authenticate(String login) {
        var authentication = new UsernamePasswordAuthenticationToken(login, "password", List.of());

        SecurityContextHolder.getContext().setAuthentication(authentication);
    }

    // ==========================================
    // NETTOYAGE AUTOMATIQUE
    // ==========================================

    @AfterEach
    void tearDown() throws Exception {
        // Arreter les threads avant le nettoyage
        if (executor != null) {
            executor.shutdownNow();

            assertTrue(executor.awaitTermination(20, TimeUnit.SECONDS), "Les threads doivent etre termines");
        }

        SecurityContextHolder.clearContext();

        TransactionTemplate transaction = new TransactionTemplate(transactionManager);

        transaction.executeWithoutResult(status -> {
            // Recuperer uniquement les reservations
            // appartenant aux utilisateurs de ce test
            List<Long> reservationIds = List.of();

            if (!createdUserIds.isEmpty()) {
                reservationIds = entityManager
                    .createQuery(
                        """
                        select r.id
                        from Reservation r
                        where r.user.id in :userIds
                        """,
                        Long.class
                    )
                    .setParameter("userIds", createdUserIds)
                    .getResultList();
            }

            // 1. Supprimer les tickets
            for (Long reservationId : reservationIds) {
                ticketRepository.deleteAll(ticketRepository.findByReservationId(reservationId));
            }

            ticketRepository.flush();

            // 2. Supprimer les reservations
            reservationRepository.deleteAllById(reservationIds);

            reservationRepository.flush();

            // 3. Supprimer la seance
            if (seanceId != null) {
                seanceRepository.deleteById(seanceId);
                seanceRepository.flush();
            }

            // 4. Supprimer uniquement les places creees
            placeRepository.deleteAllById(createdPlaceIds);

            placeRepository.flush();

            // 5. Supprimer le film
            if (filmId != null) {
                filmRepository.deleteById(filmId);
                filmRepository.flush();
            }

            // 6. Supprimer les utilisateurs de test
            userRepository.deleteAllById(createdUserIds);

            userRepository.flush();
        });
    }
}
