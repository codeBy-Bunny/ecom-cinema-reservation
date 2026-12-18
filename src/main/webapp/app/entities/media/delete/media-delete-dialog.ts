import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap/modal';

import { ITEM_DELETED_EVENT } from 'app/config';
import { AlertError } from 'app/shared/alert';
import { IMedia } from '../media.model';
import { MediaService } from '../service/media.service';

@Component({
  templateUrl: './media-delete-dialog.html',
  imports: [FormsModule, FontAwesomeModule, AlertError],
})
export class MediaDeleteDialog {
  media?: IMedia;

  protected readonly mediaService = inject(MediaService);
  protected readonly activeModal = inject(NgbActiveModal);

  cancel(): void {
    this.activeModal.dismiss();
  }

  confirmDelete(id: number): void {
    this.mediaService.delete(id).subscribe(() => {
      this.activeModal.close(ITEM_DELETED_EVENT);
    });
  }
}
