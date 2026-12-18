import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap/modal';

import { ITEM_DELETED_EVENT } from 'app/config';
import { AlertError } from 'app/shared/alert';
import { ISeance } from '../seance.model';
import { SeanceService } from '../service/seance.service';

@Component({
  templateUrl: './seance-delete-dialog.html',
  imports: [FormsModule, FontAwesomeModule, AlertError],
})
export class SeanceDeleteDialog {
  seance?: ISeance;

  protected readonly seanceService = inject(SeanceService);
  protected readonly activeModal = inject(NgbActiveModal);

  cancel(): void {
    this.activeModal.dismiss();
  }

  confirmDelete(id: number): void {
    this.seanceService.delete(id).subscribe(() => {
      this.activeModal.close(ITEM_DELETED_EVENT);
    });
  }
}
