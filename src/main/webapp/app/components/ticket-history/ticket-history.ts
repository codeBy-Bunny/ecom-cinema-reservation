import { Component, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';

import { TicketService } from 'app/entities/ticket/service/ticket.service';
import FormatMediumDatePipe from '../../shared/date/format-medium-date.pipe';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';

@Component({
  imports: [FormatMediumDatePipe, FaIconComponent],
  selector: 'jhi-ticket-history',
  styleUrl: './ticket-history.scss',
  templateUrl: './ticket-history.html',
})
export default class TicketHistory {
  readonly ticketService = inject(TicketService);
  private readonly route = inject(ActivatedRoute);
  readonly reservationId = toSignal(this.route.paramMap.pipe(map(params => Number(params.get('reservationId')))), {
    initialValue: Number(this.route.snapshot.paramMap.get('reservationId')),
  });

  readonly isLoading = this.ticketService.reservationTicketsResource.isLoading;
  readonly hasError = this.ticketService.reservationTicketsResource.error;
  readonly tickets = this.ticketService.reservationTickets;

  ngOnInit() {
    this.ticketService.reservationTicketsParams.set(this.reservationId());
  }
}
