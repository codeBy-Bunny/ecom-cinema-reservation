package com.cinemaproject.app.service;

import com.cinemaproject.app.domain.Place;
import com.cinemaproject.app.domain.Reservation;
import com.cinemaproject.app.domain.Seance;
import com.cinemaproject.app.domain.Ticket;
import com.cinemaproject.app.domain.User;
import com.cinemaproject.app.domain.enumeration.StatutReservation;
import com.cinemaproject.app.repository.PlaceRepository;
import com.cinemaproject.app.repository.ReservationRepository;
import com.cinemaproject.app.repository.SeanceRepository;
import com.cinemaproject.app.repository.TicketRepository;
import com.cinemaproject.app.repository.UserRepository;
import com.cinemaproject.app.repository.search.ReservationSearchRepository;
import com.cinemaproject.app.repository.search.TicketSearchRepository;
import com.cinemaproject.app.security.SecurityUtils;
import com.cinemaproject.app.service.dto.CheckoutItemDTO;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ReservationService {

    private final ReservationRepository reservationRepository;
    private final TicketRepository ticketRepository;
    private final SeanceRepository seanceRepository;
    private final PlaceRepository placeRepository;
    private final UserRepository userRepository;

    private final ReservationSearchRepository reservationSearchRepository;
    private final TicketSearchRepository ticketSearchRepository;

    public ReservationService(
        ReservationRepository reservationRepository,
        TicketRepository ticketRepository,
        SeanceRepository seanceRepository,
        PlaceRepository placeRepository,
        UserRepository userRepository,
        ReservationSearchRepository reservationSearchRepository,
        TicketSearchRepository ticketSearchRepository
    ) {
        this.reservationRepository = reservationRepository;
        this.ticketRepository = ticketRepository;
        this.seanceRepository = seanceRepository;
        this.placeRepository = placeRepository;
        this.userRepository = userRepository;
        this.reservationSearchRepository = reservationSearchRepository;
        this.ticketSearchRepository = ticketSearchRepository;
    }

    @Transactional
    public Reservation validateReservation(List<CheckoutItemDTO> items) {
        // 1. Vérifier que le panier n'est pas vide
        if (items == null || items.isEmpty()) {
            throw new IllegalArgumentException("Le panier est vide");
        }

        // 2. Récupérer l'utilisateur connecté
        String login = SecurityUtils.getCurrentUserLogin().orElseThrow(() -> new IllegalStateException("Utilisateur non connecté"));

        User user = userRepository.findOneByLogin(login).orElseThrow(() -> new IllegalStateException("Utilisateur introuvable"));

        // 3. Verifier la structure du panier AVANT de prendre les verrous
        // Trier les identifiants des seances pour eviter le deadlock
        // Il possede deux proprietes: Il elimine les doublons et trie les identifiants par ordre croissant
        Set<Long> seanceIds = new TreeSet<>();

        for (CheckoutItemDTO item : items) {
            // Vérifier que l'identifiant de séance est renseigné.
            if (item.getSeanceId() == null) {
                throw new IllegalArgumentException("Séance invalide");
            }
            // Vérifier qu'au moins une place est sélectionnée.
            if (item.getPlaceIds() == null || item.getPlaceIds().isEmpty()) {
                throw new IllegalArgumentException("Aucune place sélectionnée pour la séance " + item.getSeanceId());
            }

            seanceIds.add(item.getSeanceId());
        }

        BigDecimal total = BigDecimal.ZERO;

        Map<Long, Seance> seancesById = new HashMap<>();
        Map<Long, Place> placesById = new HashMap<>();

        Set<String> placesDemandees = new HashSet<>();

        // 4. Prendre les verrous pessimistes dans un ordre
        for (Long seanceId : seanceIds) {
            // Recuperer et verrouiller chaque seance
            Seance seance = seanceRepository
                .findByIdForUpdate(seanceId)
                .orElseThrow(() -> new IllegalArgumentException("Séance introuvable : " + seanceId));
            // Enregistrer la seance dans la HashMap
            seancesById.put(seanceId, seance);
        }

        // 5. Vérifier les séances et les places
        for (CheckoutItemDTO item : items) {
            Seance seance = seancesById.get(item.getSeanceId());

            if (seance.getDate().isBefore(LocalDate.now())) {
                throw new IllegalArgumentException("Impossible de réserver une séance passée");
            }

            for (Long placeId : item.getPlaceIds()) {
                //Cette partie empeche un utilisateur de selectionner deux fois la meme place pour la meme seance.
                String clePlace = item.getSeanceId() + ":" + placeId; // cle compose
                //Cela permet de detecter les doublons dans le panier
                if (!placesDemandees.add(clePlace)) {
                    throw new IllegalArgumentException("La place " + placeId + " a été sélectionnée plusieurs fois");
                }

                // Recuperer la place depuis la HashMap, Si elle n'y figure pas, la rechercher en base.
                Place place = placesById.computeIfAbsent(placeId, id ->
                    placeRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Place introuvable : " + id))
                );

                //Elle verifie s'il existe deja un ticket correspondant a cette place et a cette seance
                // Place indisponible : interrompre la reservation.
                // Spring declenchera le rollback de la transaction.
                if (ticketRepository.existsBySeanceIdAndPlaceId(seance.getId(), place.getId())) {
                    throw new SeatUnavailableException("La place " + place.getRangee() + place.getNumero() + " n'est plus disponible");
                }
            }

            BigDecimal montantSeance = seance.getPrix().multiply(BigDecimal.valueOf(item.getPlaceIds().size()));

            total = total.add(montantSeance);
        }

        // 6. Créer la réservation
        Reservation reservation = new Reservation();

        reservation.setDateReservation(Instant.now());
        reservation.setStatut(StatutReservation.EN_ATTENTE);
        reservation.setMontantTotal(total);
        reservation.setUser(user);

        reservation = reservationRepository.save(reservation);
        reservationSearchRepository.save(reservation);

        // 7. Créer un ticket pour chaque place
        for (CheckoutItemDTO item : items) {
            Seance seance = seancesById.get(item.getSeanceId());

            for (Long placeId : item.getPlaceIds()) {
                Place place = placesById.get(placeId);

                Ticket ticket = new Ticket();

                ticket.setCodeTicket(generateTicketCode());
                ticket.setDateCreation(Instant.now());

                ticket.setReservation(reservation);
                ticket.setSeance(seance);
                ticket.setPlace(place);

                ticket = ticketRepository.save(ticket);
                ticketSearchRepository.save(ticket);
            }
        }

        return reservation;
    }

    private String generateTicketCode() {
        return "TCK-" + UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase();
    }
}
