import { HttpResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { NgbInputDatepicker } from '@ng-bootstrap/ng-bootstrap/datepicker';
import { Observable, finalize, map } from 'rxjs';

import { Creneau } from 'app/entities/enumerations/creneau.model';
import { StatutSeance } from 'app/entities/enumerations/statut-seance.model';
import { IFilm } from 'app/entities/film/film.model';
import { FilmService } from 'app/entities/film/service/film.service';
import { AlertError } from 'app/shared/alert';
import { ISeance } from '../seance.model';
import { SeanceService } from '../service/seance.service';

import { SeanceFormGroup, SeanceFormService } from './seance-form.service';

@Component({
  selector: 'jhi-seance-update',
  templateUrl: './seance-update.html',
  imports: [FontAwesomeModule, AlertError, ReactiveFormsModule, NgbInputDatepicker],
})
export class SeanceUpdate implements OnInit {
  readonly isSaving = signal(false);
  seance: ISeance | null = null;
  creneauValues = Object.keys(Creneau);
  statutSeanceValues = Object.keys(StatutSeance);

  filmsSharedCollection = signal<IFilm[]>([]);

  protected seanceService = inject(SeanceService);
  protected seanceFormService = inject(SeanceFormService);
  protected filmService = inject(FilmService);
  protected activatedRoute = inject(ActivatedRoute);

  // eslint-disable-next-line @typescript-eslint/member-ordering
  editForm: SeanceFormGroup = this.seanceFormService.createSeanceFormGroup();

  compareFilm = (o1: IFilm | null, o2: IFilm | null): boolean => this.filmService.compareFilm(o1, o2);

  ngOnInit(): void {
    this.activatedRoute.data.subscribe(({ seance }) => {
      this.seance = seance;
      if (seance) {
        this.updateForm(seance);
      }

      this.loadRelationshipsOptions();
    });
  }

  previousState(): void {
    globalThis.history.back();
  }

  save(): void {
    this.isSaving.set(true);
    const seance = this.seanceFormService.getSeance(this.editForm);
    if (seance.id === null) {
      this.subscribeToSaveResponse(this.seanceService.create(seance));
    } else {
      this.subscribeToSaveResponse(this.seanceService.update(seance));
    }
  }

  protected subscribeToSaveResponse(result: Observable<ISeance | null>): void {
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

  protected updateForm(seance: ISeance): void {
    this.seance = seance;
    this.seanceFormService.resetForm(this.editForm, seance);

    this.filmsSharedCollection.update(films => this.filmService.addFilmToCollectionIfMissing<IFilm>(films, seance.film));
  }

  protected loadRelationshipsOptions(): void {
    this.filmService
      .query()
      .pipe(map((res: HttpResponse<IFilm[]>) => res.body ?? []))
      .pipe(map((films: IFilm[]) => this.filmService.addFilmToCollectionIfMissing<IFilm>(films, this.seance?.film)))
      .subscribe((films: IFilm[]) => this.filmsSharedCollection.set(films));
  }
}
