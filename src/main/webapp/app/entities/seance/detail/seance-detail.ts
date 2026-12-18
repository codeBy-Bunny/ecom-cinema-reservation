import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';

import { Alert, AlertError } from 'app/shared/alert';
import { FormatMediumDatePipe } from 'app/shared/date';
import { ISeance } from '../seance.model';

@Component({
  selector: 'jhi-seance-detail',
  templateUrl: './seance-detail.html',
  imports: [FontAwesomeModule, Alert, AlertError, RouterLink, FormatMediumDatePipe],
})
export class SeanceDetail {
  readonly seance = input<ISeance | null>(null);

  previousState(): void {
    globalThis.history.back();
  }
}
