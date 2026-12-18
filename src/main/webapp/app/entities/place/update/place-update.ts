import { Component, OnInit, inject, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { Observable, finalize } from 'rxjs';

import { AlertError } from 'app/shared/alert';
import { IPlace } from '../place.model';
import { PlaceService } from '../service/place.service';

import { PlaceFormGroup, PlaceFormService } from './place-form.service';

@Component({
  selector: 'jhi-place-update',
  templateUrl: './place-update.html',
  imports: [FontAwesomeModule, AlertError, ReactiveFormsModule],
})
export class PlaceUpdate implements OnInit {
  readonly isSaving = signal(false);
  place: IPlace | null = null;

  protected placeService = inject(PlaceService);
  protected placeFormService = inject(PlaceFormService);
  protected activatedRoute = inject(ActivatedRoute);

  // eslint-disable-next-line @typescript-eslint/member-ordering
  editForm: PlaceFormGroup = this.placeFormService.createPlaceFormGroup();

  ngOnInit(): void {
    this.activatedRoute.data.subscribe(({ place }) => {
      this.place = place;
      if (place) {
        this.updateForm(place);
      }
    });
  }

  previousState(): void {
    globalThis.history.back();
  }

  save(): void {
    this.isSaving.set(true);
    const place = this.placeFormService.getPlace(this.editForm);
    if (place.id === null) {
      this.subscribeToSaveResponse(this.placeService.create(place));
    } else {
      this.subscribeToSaveResponse(this.placeService.update(place));
    }
  }

  protected subscribeToSaveResponse(result: Observable<IPlace | null>): void {
    result.pipe(finalize(() => this.onSaveFinalize())).subscribe({
      next: () => this.onSaveSuccess(),
      error: () => this.onSaveError(),
    });
  }

  protected onSaveSuccess(): void {
    this.previousState();
  }

  protected onSaveError(): void {
    // Api for inheritance.
  }

  protected onSaveFinalize(): void {
    this.isSaving.set(false);
  }

  protected updateForm(place: IPlace): void {
    this.place = place;
    this.placeFormService.resetForm(this.editForm, place);
  }
}
