import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';

import { Alert, AlertError } from 'app/shared/alert';
import { IMedia } from '../media.model';

@Component({
  selector: 'jhi-media-detail',
  templateUrl: './media-detail.html',
  imports: [FontAwesomeModule, Alert, AlertError, RouterLink],
})
export class MediaDetail {
  readonly media = input<IMedia | null>(null);

  previousState(): void {
    globalThis.history.back();
  }
}
