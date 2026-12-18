import { Component, input, output } from '@angular/core';

import { FormatMediumDatePipe } from 'app/shared/date';
import { IFilm } from 'app/entities/film/film.model';

/**
 * Carte d'un film : affiche, genre, titre, sortie, durée, description.
 * Composant "présentation" : il ne charge rien, le parent lui fournit les données.
 */
@Component({
  selector: 'jhi-film-card',
  templateUrl: './film-card.html',
  styleUrl: './film-card.scss',
  imports: [FormatMediumDatePipe],
})
export class FilmCard {
  readonly film = input.required<IFilm>();
  readonly poster = input<string | null>(null);

  // Émis quand l'utilisateur clique (ou appuie sur Entrée) sur la carte
  readonly selected = output<IFilm>();
}
