package com.cinemaproject.app.service.dto;

public class PlaceDisponibiliteDTO {

    private Long id;
    private Integer numero;
    private String rangee;
    private Boolean disponible;

    public PlaceDisponibiliteDTO(Long id, Integer numero, String rangee, Boolean disponible) {
        this.id = id;
        this.numero = numero;
        this.rangee = rangee;
        this.disponible = disponible;
    }

    public Long getId() {
        return id;
    }

    public Integer getNumero() {
        return numero;
    }

    public String getRangee() {
        return rangee;
    }

    public Boolean getDisponible() {
        return disponible;
    }
}
