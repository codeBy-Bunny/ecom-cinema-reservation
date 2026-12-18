package com.cinemaproject.app.repository;

import com.cinemaproject.app.domain.Ticket;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

/**
 * Spring Data JPA repository for the Ticket entity.
 */
@Repository
public interface TicketRepository extends JpaRepository<Ticket, Long> {
    default Optional<Ticket> findOneWithEagerRelationships(Long id) {
        return this.findOneWithToOneRelationships(id);
    }

    default List<Ticket> findAllWithEagerRelationships() {
        return this.findAllWithToOneRelationships();
    }

    default Page<Ticket> findAllWithEagerRelationships(Pageable pageable) {
        return this.findAllWithToOneRelationships(pageable);
    }

    @Query(
        value = "select ticket from Ticket ticket left join fetch ticket.seance left join fetch ticket.place",
        countQuery = "select count(ticket) from Ticket ticket"
    )
    Page<Ticket> findAllWithToOneRelationships(Pageable pageable);

    @Query("select ticket from Ticket ticket left join fetch ticket.seance left join fetch ticket.place")
    List<Ticket> findAllWithToOneRelationships();

    @Query("select ticket from Ticket ticket left join fetch ticket.seance left join fetch ticket.place where ticket.id =:id")
    Optional<Ticket> findOneWithToOneRelationships(@Param("id") Long id);

    long countBySeanceId(Long seanceId);
    boolean existsBySeanceIdAndPlaceId(Long seanceId, Long placeId);
    List<Ticket> findByReservationId(Long reservationId);

    @Query(
        """
            select ticket.seance.id, count(ticket)
            from Ticket ticket
            where ticket.seance.id in :seanceIds
            group by ticket.seance.id
        """
    )
    List<Object[]> countTicketsBySeanceIds(@Param("seanceIds") List<Long> seanceIds);
}
