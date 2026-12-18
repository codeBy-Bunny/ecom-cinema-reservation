package com.cinemaproject.app.web.rest;

import com.cinemaproject.app.domain.Reservation;
import com.cinemaproject.app.service.PaymentService;
import com.cinemaproject.app.service.dto.CheckoutSessionResponseDTO;
import com.cinemaproject.app.service.dto.ConfirmPaymentDTO;
import com.cinemaproject.app.service.dto.CreateCheckoutSessionDTO;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/payments")
public class PaymentResource {

    private final PaymentService paymentService;

    public PaymentResource(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @PostMapping("/checkout")
    public ResponseEntity<CheckoutSessionResponseDTO> createCheckout(@Valid @RequestBody CreateCheckoutSessionDTO dto) {
        return ResponseEntity.ok(paymentService.createCheckoutSession(dto.getItems()));
    }

    @PostMapping("/confirm")
    public ResponseEntity<Reservation> confirmPayment(@Valid @RequestBody ConfirmPaymentDTO dto) {
        return ResponseEntity.ok(paymentService.confirmPayment(dto.getSessionId()));
    }

    @PostMapping("/cancel")
    public ResponseEntity<Reservation> cancelPayment(@Valid @RequestBody ConfirmPaymentDTO dto) {
        return ResponseEntity.ok(paymentService.cancelPayment(dto.getSessionId()));
    }
}
