package com.cinemaproject.app.repository;

import com.cinemaproject.app.domain.Seance;
import jakarta.persistence.LockModeType;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

/**
 * Spring Data JPA repository for the Seance entity.
 */
@Repository
public interface SeanceRepository extends JpaRepository<Seance, Long> {
    default Optional<Seance> findOneWithEagerRelationships(Long id) {
        return this.findOneWithToOneRelationships(id);
    }

    default List<Seance> findAllScheduled() {
        return this.findAll()
            .stream()
            .filter(
                seance ->
                    seance.getStatut() != null &&
                    seance.getStatut().equals(com.cinemaproject.app.domain.enumeration.StatutSeance.PROGRAMMEE)
            )
            .toList();
    }

    default List<Seance> findAllWithEagerRelationships() {
        return this.findAllWithToOneRelationships();
    }

    default List<Seance> findAllScheduledWithEagerRelationships() {
        return this.findAllScheduledWithToOneRelationships();
    }

    default Page<Seance> findAllWithEagerRelationships(Pageable pageable) {
        return this.findAllWithToOneRelationships(pageable);
    }

    @Query(value = "select seance from Seance seance left join fetch seance.film", countQuery = "select count(seance) from Seance seance")
    Page<Seance> findAllWithToOneRelationships(Pageable pageable);

    @Query("select seance from Seance seance left join fetch seance.film")
    List<Seance> findAllWithToOneRelationships();

    @Query("select seance from Seance seance left join fetch seance.film where seance.statut = 'PROGRAMMEE'")
    List<Seance> findAllScheduledWithToOneRelationships();

    @Query("select seance from Seance seance left join fetch seance.film where seance.id =:id")
    Optional<Seance> findOneWithToOneRelationships(@Param("id") Long id);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select seance from Seance seance where seance.id = :id")
    Optional<Seance> findByIdForUpdate(@Param("id") Long id);

    @Query("SELECT seance FROM Seance seance LEFT JOIN FETCH seance.film WHERE seance.statut = 'PROGRAMMEE' AND seance.film.id = :id")
    List<Seance> findAllScheduledById(@Param("id") Long id);

    @Query(
        "SELECT seance FROM Seance seance LEFT JOIN FETCH seance.film WHERE seance.statut = 'PROGRAMMEE' AND seance.date BETWEEN :startDate AND :endDate ORDER BY seance.date ASC, seance.creneau ASC"
    )
    List<Seance> findAllScheduledBetween(@Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);
}
