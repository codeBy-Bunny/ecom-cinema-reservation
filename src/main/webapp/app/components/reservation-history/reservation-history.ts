import { DecimalPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, EMPTY, finalize } from 'rxjs';

import { ReservationService } from 'app/entities/reservation/service/reservation.service';
import { FormatMediumDatePipe } from 'app/shared/date';

@Component({
  imports: [DecimalPipe, FormatMediumDatePipe, RouterLink],
  selector: 'jhi-reservation-history',
  styleUrl: './reservation-history.scss',
  templateUrl: './reservation-history.html',
})
export default class ReservationHistory {
  readonly isLoading = signal(true);
  readonly hasError = signal(false);

  readonly reservations = toSignal(
    inject(ReservationService)
      .findByCurrentUser()
      .pipe(
        catchError(() => {
          this.hasError.set(true);
          return EMPTY;
        }),
        finalize(() => this.isLoading.set(false)),
      ),
    { initialValue: [] },
  );
}
