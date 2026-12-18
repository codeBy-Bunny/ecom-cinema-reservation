package com.cinemaproject.app.service.dto;

public record CheckoutSessionResponseDTO(Long reservationId, String sessionId, String checkoutUrl) {}
