package com.cinemaproject.app.service.dto;

import java.util.List;

public class ValidateReservationDTO {

    private List<Long> seanceIds;

    public List<Long> getSeanceIds() {
        return seanceIds;
    }

    public void setSeanceIds(List<Long> seanceIds) {
        this.seanceIds = seanceIds;
    }
}
