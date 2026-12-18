package com.cinemaproject.app.repository;

import com.cinemaproject.app.domain.Place;
import java.util.List;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

/**
 * Spring Data JPA repository for the Place entity.
 */
@SuppressWarnings("unused")
@Repository
public interface PlaceRepository extends JpaRepository<Place, Long> {
    @Query(
        """
        select
            place.id,
            place.numero,
            place.rangee,
            count(ticket.id)
        from Place place
        left join Ticket ticket
            on ticket.place.id = place.id
            and ticket.seance.id = :seanceId
        group by place.id, place.numero, place.rangee
        order by place.rangee, place.numero
        """
    )
    List<Object[]> findDisponibilitesBySeanceId(@Param("seanceId") Long seanceId);
}
