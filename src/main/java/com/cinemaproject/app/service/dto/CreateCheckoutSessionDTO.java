package com.cinemaproject.app.service.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import java.util.List;

public class CreateCheckoutSessionDTO {

    @Valid
    @NotEmpty
    private List<CheckoutItemDTO> items;

    public List<CheckoutItemDTO> getItems() {
        return items;
    }

    public void setItems(List<CheckoutItemDTO> items) {
        this.items = items;
    }
}
