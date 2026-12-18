package com.cinemaproject.app.repository;

import static org.junit.jupiter.api.Assertions.*;

import com.cinemaproject.app.IntegrationTest;
import com.cinemaproject.app.domain.Film;
import com.cinemaproject.app.domain.Seance;
import com.cinemaproject.app.domain.enumeration.Creneau;
import com.cinemaproject.app.domain.enumeration.Genre;
import com.cinemaproject.app.domain.enumeration.StatutSeance;
import com.cinemaproject.app.service.PaymentService;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

@IntegrationTest
@Transactional(propagation = Propagation.NOT_SUPPORTED)
class SeanceRepositoryConcurrencyIT {

    @MockitoBean
    private PaymentService paymentService;

    @Autowired
    private SeanceRepository seanceRepository;

    @Autowired
    private FilmRepository filmRepository;

    @Autowired
    private PlatformTransactionManager transactionManager;

    private final ExecutorService executor = Executors.newFixedThreadPool(2);

    private Long createdFilmId;
    private Long createdSeanceId;

    @Test
    void shouldBlockSecondTransactionUntilFirstTransactionCommits() throws Exception {
        // Creer un film de test
        Film film = new Film();
        film.setTitre("Film test verrou pessimiste");
        film.setDescription("Film utilise pour tester le verrouillage");
        film.setDuree(120);
        film.setDateSortie(LocalDate.now());
        film.setGenre(Genre.values()[0]);

        film = filmRepository.saveAndFlush(film);
        createdFilmId = film.getId();

        // Creer une seance future
        Seance seance = new Seance();
        seance.setDate(LocalDate.now().plusDays(1));
        seance.setCreneau(Creneau.C10H00);
        seance.setStatut(StatutSeance.PROGRAMMEE);
        seance.setPrix(new BigDecimal("8.50"));
        seance.setFilm(film);

        seance = seanceRepository.saveAndFlush(seance);
        createdSeanceId = seance.getId();

        Long seanceId = createdSeanceId;

        CountDownLatch firstLockAcquired = new CountDownLatch(1);

        CountDownLatch allowFirstCommit = new CountDownLatch(1);

        CountDownLatch secondTransactionStarted = new CountDownLatch(1);

        CountDownLatch secondLockAcquired = new CountDownLatch(1);

        // ==========================================
        // TRANSACTION 1
        // ==========================================

        Future<?> tx1 = executor.submit(() -> {
            TransactionTemplate transaction = new TransactionTemplate(transactionManager);

            transaction.executeWithoutResult(status -> {
                seanceRepository.findByIdForUpdate(seanceId).orElseThrow();

                firstLockAcquired.countDown();

                try {
                    if (!allowFirstCommit.await(15, TimeUnit.SECONDS)) {
                        throw new IllegalStateException("Timeout en attente de Tx1");
                    }
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                    throw new IllegalStateException(e);
                }
            });
        });

        Future<?> tx2;

        try {
            assertTrue(firstLockAcquired.await(5, TimeUnit.SECONDS), "Tx1 aurait du prendre le verrou");

            // ==========================================
            // TRANSACTION 2
            // ==========================================

            tx2 = executor.submit(() -> {
                TransactionTemplate transaction = new TransactionTemplate(transactionManager);

                transaction.executeWithoutResult(status -> {
                    secondTransactionStarted.countDown();

                    // Tx2 doit attendre la liberation du verrou
                    seanceRepository.findByIdForUpdate(seanceId).orElseThrow();

                    secondLockAcquired.countDown();
                });
            });

            assertTrue(secondTransactionStarted.await(5, TimeUnit.SECONDS), "Tx2 aurait du demarrer");

            // Tx2 ne doit pas obtenir le verrou
            // tant que Tx1 le possede.
            assertFalse(secondLockAcquired.await(500, TimeUnit.MILLISECONDS), "Tx2 ne devrait pas obtenir le verrou avant Tx1");
        } finally {
            // Liberer Tx1 meme si une assertion echoue
            allowFirstCommit.countDown();
        }

        // Attendre le commit de Tx1
        tx1.get(15, TimeUnit.SECONDS);

        // Tx2 doit maintenant pouvoir obtenir le verrou
        assertTrue(secondLockAcquired.await(5, TimeUnit.SECONDS), "Tx2 devrait obtenir le verrou apres le commit de Tx1");

        tx2.get(15, TimeUnit.SECONDS);
    }

    // ==========================================
    // NETTOYAGE AUTOMATIQUE
    // ==========================================

    @AfterEach
    void tearDown() throws Exception {
        // Arreter les threads avant de supprimer les donnees
        executor.shutdownNow();

        assertTrue(executor.awaitTermination(20, TimeUnit.SECONDS), "Les threads doivent etre termines");

        TransactionTemplate transaction = new TransactionTemplate(transactionManager);

        transaction.executeWithoutResult(status -> {
            // 1. Supprimer la seance
            if (createdSeanceId != null) {
                seanceRepository.deleteById(createdSeanceId);
                seanceRepository.flush();
            }

            // 2. Supprimer le film
            if (createdFilmId != null) {
                filmRepository.deleteById(createdFilmId);
                filmRepository.flush();
            }
        });
    }
}
