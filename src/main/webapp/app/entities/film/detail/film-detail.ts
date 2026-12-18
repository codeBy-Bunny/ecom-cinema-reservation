import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';

import { Alert, AlertError } from 'app/shared/alert';
import { FormatMediumDatePipe } from 'app/shared/date';
import { IFilm } from '../film.model';

@Component({
  selector: 'jhi-film-detail',
  templateUrl: './film-detail.html',
  imports: [FontAwesomeModule, Alert, AlertError, RouterLink, FormatMediumDatePipe],
})
export class FilmDetail {
  readonly film = input<IFilm | null>(null);

  previousState(): void {
    globalThis.history.back();
  }
}
