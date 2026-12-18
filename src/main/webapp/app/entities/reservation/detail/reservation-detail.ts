import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';

import { Alert, AlertError } from 'app/shared/alert';
import { FormatMediumDatetimePipe } from 'app/shared/date';
import { IReservation } from '../reservation.model';

@Component({
  selector: 'jhi-reservation-detail',
  templateUrl: './reservation-detail.html',
  imports: [FontAwesomeModule, Alert, AlertError, RouterLink, FormatMediumDatetimePipe],
})
export class ReservationDetail {
  readonly reservation = input<IReservation | null>(null);

  previousState(): void {
    globalThis.history.back();
  }
}
