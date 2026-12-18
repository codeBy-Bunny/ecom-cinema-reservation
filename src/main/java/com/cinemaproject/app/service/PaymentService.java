package com.cinemaproject.app.service;

import com.cinemaproject.app.domain.Reservation;
import com.cinemaproject.app.domain.Ticket;
import com.cinemaproject.app.domain.enumeration.StatutReservation;
import com.cinemaproject.app.repository.ReservationRepository;
import com.cinemaproject.app.repository.TicketRepository;
import com.cinemaproject.app.repository.search.ReservationSearchRepository;
import com.cinemaproject.app.repository.search.TicketSearchRepository;
import com.cinemaproject.app.security.SecurityUtils;
import com.cinemaproject.app.service.dto.CheckoutItemDTO;
import com.cinemaproject.app.service.dto.CheckoutSessionResponseDTO;
import com.stripe.exception.StripeException;
import com.stripe.model.checkout.Session;
import com.stripe.param.checkout.SessionCreateParams;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PaymentService {

    private final ReservationService reservationService;
    private final MailService mailService;
    private final ReservationRepository reservationRepository;
    private final ReservationSearchRepository reservationSearchRepository;
    private final TicketRepository ticketRepository;
    private final TicketSearchRepository ticketSearchRepository;
    private final String stripeSecretKey;
    private final String successUrl;
    private final String cancelUrl;

    public PaymentService(
        ReservationService reservationService,
        MailService mailService,
        ReservationRepository reservationRepository,
        ReservationSearchRepository reservationSearchRepository,
        TicketRepository ticketRepository,
        TicketSearchRepository ticketSearchRepository,
        @Value("${application.payment.secret-key}") String stripeSecretKey,
        @Value("${application.payment.success-url}") String successUrl,
        @Value("${application.payment.cancel-url}") String cancelUrl
    ) {
        this.reservationService = reservationService;
        this.mailService = mailService;
        this.reservationRepository = reservationRepository;
        this.reservationSearchRepository = reservationSearchRepository;
        this.ticketRepository = ticketRepository;
        this.ticketSearchRepository = ticketSearchRepository;
        this.stripeSecretKey = stripeSecretKey;
        this.successUrl = successUrl;
        this.cancelUrl = cancelUrl;
    }

    public CheckoutSessionResponseDTO createCheckoutSession(List<CheckoutItemDTO> items) {
        validateStripeConfiguration();
        Reservation reservation = reservationService.validateReservation(items);
        SessionCreateParams sessionParams = buildSessionCreateParams(reservation);

        try {
            Session session = Session.create(sessionParams, com.stripe.net.RequestOptions.builder().setApiKey(stripeSecretKey).build());
            reservation.setStripeSessionId(session.getId());
            reservationRepository.save(reservation);
            reservationSearchRepository.index(reservation);
            return new CheckoutSessionResponseDTO(reservation.getId(), session.getId(), session.getUrl());
        } catch (StripeException e) {
            throw new IllegalStateException("Impossible de créer la session Stripe", e);
        }
    }

    private void validateStripeConfiguration() {
        if (stripeSecretKey == null || stripeSecretKey.isBlank()) {
            throw new IllegalStateException("La clé secrète Stripe n'est pas configurée");
        }
    }

    private SessionCreateParams buildSessionCreateParams(Reservation reservation) {
        return SessionCreateParams.builder()
            .setMode(SessionCreateParams.Mode.PAYMENT)
            .setSuccessUrl(successUrl)
            .setCancelUrl(cancelUrl)
            .putMetadata("reservationId", reservation.getId().toString())
            .addLineItem(buildLineItem(reservation.getMontantTotal()))
            .build();
    }

    private SessionCreateParams.LineItem buildLineItem(BigDecimal total) {
        long amountInCents = total.movePointRight(2).longValueExact();
        SessionCreateParams.LineItem.PriceData.ProductData productData = SessionCreateParams.LineItem.PriceData.ProductData.builder()
            .setName("Réservation cinéma")
            .build();
        SessionCreateParams.LineItem.PriceData priceData = SessionCreateParams.LineItem.PriceData.builder()
            .setCurrency("eur")
            .setUnitAmount(amountInCents)
            .setProductData(productData)
            .build();

        return SessionCreateParams.LineItem.builder().setPriceData(priceData).setQuantity(1L).build();
    }

    @Transactional
    public Reservation cancelPayment(String sessionId) {
        Reservation reservation = getReservationForCurrentUserBySessionId(sessionId);
        cancelReservation(reservation.getId());
        return reservation;
    }

    private Reservation getReservationForCurrentUserBySessionId(String sessionId) {
        Reservation reservation = reservationRepository
            .findOneByStripeSessionId(sessionId)
            .orElseThrow(() -> new IllegalArgumentException("Session de paiement inconnue"));

        String login = SecurityUtils.getCurrentUserLogin().orElseThrow(() -> new IllegalStateException("Utilisateur non connecté"));
        if (!reservation.getUser().getLogin().equals(login)) {
            throw new IllegalArgumentException("La session de paiement n'appartient pas à cet utilisateur");
        }

        return reservation;
    }

    private void cancelReservation(Long reservationId) {
        Reservation reservation = reservationRepository
            .findById(reservationId)
            .orElseThrow(() -> new IllegalArgumentException("Réservation inconnue : " + reservationId));

        if (reservation.getStatut() == StatutReservation.ANNULEE) {
            return;
        }

        List<Ticket> tickets = ticketRepository.findByReservationId(reservationId);
        for (Ticket ticket : tickets) {
            ticketRepository.delete(ticket);
            ticketSearchRepository.deleteFromIndexById(ticket.getId());
        }

        reservation.setStatut(StatutReservation.ANNULEE);
        reservationRepository.save(reservation);
        reservationSearchRepository.index(reservation);
    }

    @Scheduled(fixedDelay = 300000)
    @Transactional
    public void cancelExpiredReservations() {
        Instant expirationLimit = Instant.now().minus(30, ChronoUnit.MINUTES);
        List<Reservation> expiredReservations = reservationRepository.findByStatutAndDateReservationBefore(
            StatutReservation.EN_ATTENTE,
            expirationLimit
        );

        for (Reservation reservation : expiredReservations) {
            cancelReservation(reservation.getId());
        }
    }

    @Transactional
    public Reservation confirmPayment(String sessionId) {
        Reservation reservation = getReservationForCurrentUserBySessionId(sessionId);

        try {
            Session session = Session.retrieve(sessionId, com.stripe.net.RequestOptions.builder().setApiKey(stripeSecretKey).build());
            if (!"paid".equals(session.getPaymentStatus())) {
                throw new IllegalStateException("Le paiement Stripe n'est pas confirmé");
            }
            if (reservation.getStatut() != StatutReservation.CONFIRMEE) {
                reservation.setStatut(StatutReservation.CONFIRMEE);
                reservationRepository.save(reservation);
                reservationSearchRepository.index(reservation);
                mailService.sendPurchaseConfirmationEmail(reservation);
            }
            return reservation;
        } catch (StripeException e) {
            throw new IllegalStateException("Impossible de vérifier le paiement Stripe", e);
        }
    }
}
