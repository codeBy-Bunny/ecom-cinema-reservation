import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap/modal';

import { ITEM_DELETED_EVENT } from 'app/config';
import { AlertError } from 'app/shared/alert';
import { TicketService } from '../service/ticket.service';
import { ITicket } from '../ticket.model';

@Component({
  templateUrl: './ticket-delete-dialog.html',
  imports: [FormsModule, FontAwesomeModule, AlertError],
})
export class TicketDeleteDialog {
  ticket?: ITicket;

  protected readonly ticketService = inject(TicketService);
  protected readonly activeModal = inject(NgbActiveModal);

  cancel(): void {
    this.activeModal.dismiss();
  }

  confirmDelete(id: number): void {
    this.ticketService.delete(id).subscribe(() => {
      this.activeModal.close(ITEM_DELETED_EVENT);
    });
  }
}
