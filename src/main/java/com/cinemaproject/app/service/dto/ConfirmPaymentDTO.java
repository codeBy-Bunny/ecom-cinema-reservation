package com.cinemaproject.app.service.dto;

import jakarta.validation.constraints.NotBlank;

public class ConfirmPaymentDTO {

    @NotBlank
    private String sessionId;

    public String getSessionId() {
        return sessionId;
    }

    public void setSessionId(String sessionId) {
        this.sessionId = sessionId;
    }
}
