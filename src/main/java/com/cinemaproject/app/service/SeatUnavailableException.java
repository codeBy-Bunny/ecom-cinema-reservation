package com.cinemaproject.app.service;

public class SeatUnavailableException extends IllegalStateException {

    public SeatUnavailableException(String message) {
        super(message);
    }
}
