import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap/modal';

import { ITEM_DELETED_EVENT } from 'app/config';
import { AlertError } from 'app/shared/alert';
import { IPlace } from '../place.model';
import { PlaceService } from '../service/place.service';

@Component({
  templateUrl: './place-delete-dialog.html',
  imports: [FormsModule, FontAwesomeModule, AlertError],
})
export class PlaceDeleteDialog {
  place?: IPlace;

  protected readonly placeService = inject(PlaceService);
  protected readonly activeModal = inject(NgbActiveModal);

  cancel(): void {
    this.activeModal.dismiss();
  }

  confirmDelete(id: number): void {
    this.placeService.delete(id).subscribe(() => {
      this.activeModal.close(ITEM_DELETED_EVENT);
    });
  }
}
