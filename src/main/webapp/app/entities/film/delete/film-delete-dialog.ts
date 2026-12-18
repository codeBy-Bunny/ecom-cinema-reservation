import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap/modal';

import { ITEM_DELETED_EVENT } from 'app/config';
import { AlertError } from 'app/shared/alert';
import { IFilm } from '../film.model';
import { FilmService } from '../service/film.service';

@Component({
  templateUrl: './film-delete-dialog.html',
  imports: [FormsModule, FontAwesomeModule, AlertError],
})
export class FilmDeleteDialog {
  film?: IFilm;

  protected readonly filmService = inject(FilmService);
  protected readonly activeModal = inject(NgbActiveModal);

  cancel(): void {
    this.activeModal.dismiss();
  }

  confirmDelete(id: number): void {
    this.filmService.delete(id).subscribe(() => {
      this.activeModal.close(ITEM_DELETED_EVENT);
    });
  }
}
