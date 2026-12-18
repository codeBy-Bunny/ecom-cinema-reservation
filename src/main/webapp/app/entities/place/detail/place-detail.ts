import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';

import { Alert, AlertError } from 'app/shared/alert';
import { IPlace } from '../place.model';

@Component({
  selector: 'jhi-place-detail',
  templateUrl: './place-detail.html',
  imports: [FontAwesomeModule, Alert, AlertError, RouterLink],
})
export class PlaceDetail {
  readonly place = input<IPlace | null>(null);

  previousState(): void {
    globalThis.history.back();
  }
}
