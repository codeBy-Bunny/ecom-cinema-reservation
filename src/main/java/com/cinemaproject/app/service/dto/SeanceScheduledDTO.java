package com.cinemaproject.app.service.dto;

import com.cinemaproject.app.domain.Film;
import com.cinemaproject.app.domain.enumeration.Creneau;
import com.cinemaproject.app.domain.enumeration.StatutSeance;
import java.math.BigDecimal;
import java.time.LocalDate;

public class SeanceScheduledDTO {

    private Long id;
    private LocalDate date;
    private Creneau creneau;
    private BigDecimal prix;
    private StatutSeance statut;
    private Film film;
    private Long placesRestantes;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public LocalDate getDate() {
        return date;
    }

    public void setDate(LocalDate date) {
        this.date = date;
    }

    public Creneau getCreneau() {
        return creneau;
    }

    public void setCreneau(Creneau creneau) {
        this.creneau = creneau;
    }

    public BigDecimal getPrix() {
        return prix;
    }

    public void setPrix(BigDecimal prix) {
        this.prix = prix;
    }

    public StatutSeance getStatut() {
        return statut;
    }

    public void setStatut(StatutSeance statut) {
        this.statut = statut;
    }

    public Film getFilm() {
        return film;
    }

    public void setFilm(Film film) {
        this.film = film;
    }

    public Long getPlacesRestantes() {
        return placesRestantes;
    }

    public void setPlacesRestantes(Long placesRestantes) {
        this.placesRestantes = placesRestantes;
    }
}
