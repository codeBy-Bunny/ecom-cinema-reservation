package com.cinemaproject.app.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import com.cinemaproject.app.domain.Place;
import com.cinemaproject.app.domain.Reservation;
import com.cinemaproject.app.domain.Seance;
import com.cinemaproject.app.domain.Ticket;
import com.cinemaproject.app.domain.User;
import com.cinemaproject.app.domain.enumeration.StatutReservation;
import com.cinemaproject.app.domain.enumeration.StatutSeance;
import com.cinemaproject.app.repository.PlaceRepository;
import com.cinemaproject.app.repository.ReservationRepository;
import com.cinemaproject.app.repository.SeanceRepository;
import com.cinemaproject.app.repository.TicketRepository;
import com.cinemaproject.app.repository.UserRepository;
import com.cinemaproject.app.repository.search.ReservationSearchRepository;
import com.cinemaproject.app.repository.search.TicketSearchRepository;
import com.cinemaproject.app.service.dto.CheckoutItemDTO;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InOrder;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

@ExtendWith(MockitoExtension.class)
class ReservationServiceTest {

    @Mock
    private ReservationRepository reservationRepository;

    @Mock
    private TicketRepository ticketRepository;

    @Mock
    private SeanceRepository seanceRepository;

    @Mock
    private PlaceRepository placeRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private ReservationSearchRepository reservationSearchRepository;

    @Mock
    private TicketSearchRepository ticketSearchRepository;

    @InjectMocks
    private ReservationService reservationService;

    @BeforeEach
    void setUp() {
        var authentication = new UsernamePasswordAuthenticationToken("user", "user");

        SecurityContextHolder.getContext().setAuthentication(authentication);
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    private CheckoutItemDTO checkoutItem(Long seanceId, Long... placeIds) {
        CheckoutItemDTO item = new CheckoutItemDTO();

        item.setSeanceId(seanceId);
        item.setPlaceIds(List.of(placeIds));

        return item;
    }

    private Seance futureSeance(Long id, String price) {
        Seance seance = new Seance();
        seance.setId(id);
        seance.setDate(LocalDate.now().plusDays(1));
        seance.setPrix(new BigDecimal(price));
        seance.setStatut(StatutSeance.PROGRAMMEE);
        return seance;
    }

    private Place seat(Long id, String row, int number) {
        Place place = new Place();
        place.setId(id);
        place.setRangee(row);
        place.setNumero(number);
        return place;
    }

    // ==========================================
    // TEST 1: Reject non-existing séance
    // ==========================================

    @Test
    void shouldRejectNonExistingSeance() {
        // GIVEN
        Long seanceId = 999L;

        when(userRepository.findOneByLogin("user")).thenReturn(Optional.of(new User()));

        when(seanceRepository.findByIdForUpdate(seanceId)).thenReturn(Optional.empty());

        List<CheckoutItemDTO> items = List.of(checkoutItem(seanceId, 1L));

        // WHEN
        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class, () ->
            reservationService.validateReservation(items)
        );

        // THEN
        assertEquals("Séance introuvable : 999", exception.getMessage());

        verify(seanceRepository).findByIdForUpdate(seanceId);

        verifyNoInteractions(reservationRepository, ticketRepository, reservationSearchRepository, ticketSearchRepository);
    }

    // ==========================================
    // TEST 2: Reject empty shopping cart
    // ==========================================

    @Test
    void shouldRejectEmptyCart() {
        // GIVEN
        List<CheckoutItemDTO> items = List.of();

        // WHEN
        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class, () ->
            reservationService.validateReservation(items)
        );

        // THEN
        assertEquals("Le panier est vide", exception.getMessage());

        verifyNoInteractions(
            reservationRepository,
            ticketRepository,
            seanceRepository,
            placeRepository,
            userRepository,
            reservationSearchRepository,
            ticketSearchRepository
        );
    }

    // ==========================================
    // TEST 3: Reject expired séance
    // ==========================================

    @Test
    void shouldRejectExpiredSeance() {
        // GIVEN
        Long seanceId = 12L;

        User user = new User();

        Seance seance = new Seance();
        seance.setId(seanceId);
        seance.setDate(LocalDate.now().minusDays(1));
        seance.setStatut(StatutSeance.PROGRAMMEE);
        seance.setPrix(new BigDecimal("8.00"));

        when(userRepository.findOneByLogin("user")).thenReturn(Optional.of(user));

        when(seanceRepository.findByIdForUpdate(seanceId)).thenReturn(Optional.of(seance));

        List<CheckoutItemDTO> items = List.of(checkoutItem(seanceId, 1L));

        // WHEN
        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class, () ->
            reservationService.validateReservation(items)
        );

        // THEN
        assertEquals("Impossible de réserver une séance passée", exception.getMessage());

        verify(reservationRepository, never()).save(any(Reservation.class));

        verify(ticketRepository, never()).save(any(Ticket.class));
    }

    @Test
    void shouldLockSeancesInAscendingOrder() {
        // GIVEN
        User user = new User();

        Seance seance5 = new Seance();
        seance5.setId(5L);
        seance5.setDate(LocalDate.now().plusDays(1));
        seance5.setPrix(new BigDecimal("8.00"));

        Seance seance12 = new Seance();
        seance12.setId(12L);
        seance12.setDate(LocalDate.now().plusDays(1));
        seance12.setPrix(new BigDecimal("8.00"));

        Seance seance20 = new Seance();
        seance20.setId(20L);
        seance20.setDate(LocalDate.now().minusDays(1));
        seance20.setPrix(new BigDecimal("8.00"));

        when(userRepository.findOneByLogin("user")).thenReturn(Optional.of(user));

        when(seanceRepository.findByIdForUpdate(5L)).thenReturn(Optional.of(seance5));
        when(seanceRepository.findByIdForUpdate(12L)).thenReturn(Optional.of(seance12));
        when(seanceRepository.findByIdForUpdate(20L)).thenReturn(Optional.of(seance20));

        List<CheckoutItemDTO> items = List.of(checkoutItem(20L, 1L), checkoutItem(5L, 2L), checkoutItem(12L, 3L));

        // WHEN
        assertThrows(IllegalArgumentException.class, () -> reservationService.validateReservation(items));

        // THEN
        InOrder inOrder = inOrder(seanceRepository);

        inOrder.verify(seanceRepository).findByIdForUpdate(5L);
        inOrder.verify(seanceRepository).findByIdForUpdate(12L);
        inOrder.verify(seanceRepository).findByIdForUpdate(20L);
    }

    // ==========================================
    // TEST 4: Successful reservation
    // ==========================================

    @Test
    void shouldCreateReservationAndTicketForAvailableSeat() {
        User user = new User();
        Seance seance = futureSeance(10L, "8.50");
        Place place = seat(1L, "A", 1);

        when(userRepository.findOneByLogin("user")).thenReturn(Optional.of(user));
        when(seanceRepository.findByIdForUpdate(10L)).thenReturn(Optional.of(seance));
        when(placeRepository.findById(1L)).thenReturn(Optional.of(place));

        when(reservationRepository.save(any(Reservation.class))).thenAnswer(inv -> inv.getArgument(0));
        when(ticketRepository.save(any(Ticket.class))).thenAnswer(inv -> inv.getArgument(0));

        Reservation result = reservationService.validateReservation(List.of(checkoutItem(10L, 1L)));

        assertNotNull(result);
        assertEquals(StatutReservation.EN_ATTENTE, result.getStatut());
        assertEquals(new BigDecimal("8.50"), result.getMontantTotal());
        assertSame(user, result.getUser());
        assertNotNull(result.getDateReservation());

        verify(reservationRepository).save(any(Reservation.class));
        verify(reservationSearchRepository).save(result);

        ArgumentCaptor<Ticket> captor = ArgumentCaptor.forClass(Ticket.class);

        verify(ticketRepository).save(captor.capture());

        Ticket ticket = captor.getValue();

        assertSame(result, ticket.getReservation());
        assertSame(seance, ticket.getSeance());
        assertSame(place, ticket.getPlace());
        assertNotNull(ticket.getCodeTicket());
        assertTrue(ticket.getCodeTicket().matches("TCK-[A-F0-9]{8}"));
        assertNotNull(ticket.getDateCreation());

        verify(ticketSearchRepository).save(ticket);
    }

    // ==========================================
    // TEST 5: Total price for several seats
    // ==========================================

    @Test
    void shouldCalculateTotalAndCreateOneTicketPerSeat() {
        when(userRepository.findOneByLogin("user")).thenReturn(Optional.of(new User()));

        when(seanceRepository.findByIdForUpdate(10L)).thenReturn(Optional.of(futureSeance(10L, "12.50")));

        when(placeRepository.findById(1L)).thenReturn(Optional.of(seat(1L, "B", 1)));
        when(placeRepository.findById(2L)).thenReturn(Optional.of(seat(2L, "B", 2)));
        when(placeRepository.findById(3L)).thenReturn(Optional.of(seat(3L, "B", 3)));

        when(reservationRepository.save(any(Reservation.class))).thenAnswer(inv -> inv.getArgument(0));
        when(ticketRepository.save(any(Ticket.class))).thenAnswer(inv -> inv.getArgument(0));

        Reservation result = reservationService.validateReservation(List.of(checkoutItem(10L, 1L, 2L, 3L)));

        assertEquals(new BigDecimal("37.50"), result.getMontantTotal());

        verify(ticketRepository, times(3)).save(any(Ticket.class));
        verify(ticketSearchRepository, times(3)).save(any(Ticket.class));
        verify(reservationRepository).save(any(Reservation.class));
    }

    // ==========================================
    // TEST 6: Already reserved seat
    // ==========================================

    @Test
    void shouldRejectAlreadyBookedSeatWithoutSavingAnything() {
        when(userRepository.findOneByLogin("user")).thenReturn(Optional.of(new User()));

        when(seanceRepository.findByIdForUpdate(10L)).thenReturn(Optional.of(futureSeance(10L, "8.00")));

        when(placeRepository.findById(1L)).thenReturn(Optional.of(seat(1L, "A", 4)));

        when(ticketRepository.existsBySeanceIdAndPlaceId(10L, 1L)).thenReturn(true);

        IllegalStateException error = assertThrows(IllegalStateException.class, () ->
            reservationService.validateReservation(List.of(checkoutItem(10L, 1L)))
        );

        assertEquals("La place A4 n'est plus disponible", error.getMessage());

        verify(reservationRepository, never()).save(any(Reservation.class));
        verify(ticketRepository, never()).save(any(Ticket.class));
    }

    // ==========================================
    // TEST 7: Same seat selected twice
    // ==========================================

    @Test
    void shouldRejectSameSeatSelectedTwice() {
        when(userRepository.findOneByLogin("user")).thenReturn(Optional.of(new User()));

        when(seanceRepository.findByIdForUpdate(10L)).thenReturn(Optional.of(futureSeance(10L, "8.00")));

        when(placeRepository.findById(1L)).thenReturn(Optional.of(seat(1L, "A", 1)));

        IllegalArgumentException error = assertThrows(IllegalArgumentException.class, () ->
            reservationService.validateReservation(List.of(checkoutItem(10L, 1L, 1L)))
        );

        assertEquals("La place 1 a été sélectionnée plusieurs fois", error.getMessage());

        verify(reservationRepository, never()).save(any(Reservation.class));
        verify(ticketRepository, never()).save(any(Ticket.class));
    }

    // ==========================================
    // TEST 8: Seat does not exist
    // ==========================================

    @Test
    void shouldRejectNonExistingSeat() {
        when(userRepository.findOneByLogin("user")).thenReturn(Optional.of(new User()));

        when(seanceRepository.findByIdForUpdate(10L)).thenReturn(Optional.of(futureSeance(10L, "8.00")));

        when(placeRepository.findById(999L)).thenReturn(Optional.empty());

        IllegalArgumentException error = assertThrows(IllegalArgumentException.class, () ->
            reservationService.validateReservation(List.of(checkoutItem(10L, 999L)))
        );

        assertEquals("Place introuvable : 999", error.getMessage());

        verify(reservationRepository, never()).save(any(Reservation.class));
        verify(ticketRepository, never()).save(any(Ticket.class));
    }

    // ==========================================
    // TEST 9: No seats selected
    // ==========================================

    @Test
    void shouldRejectCartItemWithoutSeats() {
        when(userRepository.findOneByLogin("user")).thenReturn(Optional.of(new User()));

        IllegalArgumentException error = assertThrows(IllegalArgumentException.class, () ->
            reservationService.validateReservation(List.of(checkoutItem(10L)))
        );

        assertEquals("Aucune place sélectionnée pour la séance 10", error.getMessage());

        verifyNoInteractions(reservationRepository, ticketRepository, seanceRepository, placeRepository);
    }

    // ==========================================
    // TEST 10: Missing séance ID
    // ==========================================

    @Test
    void shouldRejectMissingSeanceId() {
        when(userRepository.findOneByLogin("user")).thenReturn(Optional.of(new User()));

        IllegalArgumentException error = assertThrows(IllegalArgumentException.class, () ->
            reservationService.validateReservation(List.of(checkoutItem(null, 1L)))
        );

        assertEquals("Séance invalide", error.getMessage());

        verifyNoInteractions(reservationRepository, ticketRepository, seanceRepository, placeRepository);
    }

    // ==========================================
    // TEST 11: Unknown user
    // ==========================================

    @Test
    void shouldRejectUnknownUser() {
        when(userRepository.findOneByLogin("user")).thenReturn(Optional.empty());

        IllegalStateException error = assertThrows(IllegalStateException.class, () ->
            reservationService.validateReservation(List.of(checkoutItem(10L, 1L)))
        );

        assertEquals("Utilisateur introuvable", error.getMessage());

        verifyNoInteractions(reservationRepository, ticketRepository, seanceRepository, placeRepository);
    }

    // ==========================================
    // TEST 12: Null shopping cart
    // ==========================================

    @Test
    void shouldRejectNullCart() {
        IllegalArgumentException error = assertThrows(IllegalArgumentException.class, () -> reservationService.validateReservation(null));

        assertEquals("Le panier est vide", error.getMessage());

        verifyNoInteractions(reservationRepository, ticketRepository, seanceRepository, placeRepository, userRepository);
    }
}
