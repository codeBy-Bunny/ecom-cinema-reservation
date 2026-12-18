import { Component, OnInit, inject, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { NgbInputDatepicker } from '@ng-bootstrap/ng-bootstrap/datepicker';
import { Observable, finalize } from 'rxjs';

import { Genre } from 'app/entities/enumerations/genre.model';
import { AlertError } from 'app/shared/alert';
import { IFilm } from '../film.model';
import { FilmService } from '../service/film.service';

import { FilmFormGroup, FilmFormService } from './film-form.service';

@Component({
  selector: 'jhi-film-update',
  templateUrl: './film-update.html',
  imports: [FontAwesomeModule, AlertError, ReactiveFormsModule, NgbInputDatepicker],
})
export class FilmUpdate implements OnInit {
  readonly isSaving = signal(false);
  film: IFilm | null = null;
  genreValues = Object.keys(Genre);

  protected filmService = inject(FilmService);
  protected filmFormService = inject(FilmFormService);
  protected activatedRoute = inject(ActivatedRoute);

  // eslint-disable-next-line @typescript-eslint/member-ordering
  editForm: FilmFormGroup = this.filmFormService.createFilmFormGroup();

  ngOnInit(): void {
    this.activatedRoute.data.subscribe(({ film }) => {
      this.film = film;
      if (film) {
        this.updateForm(film);
      }
    });
  }

  previousState(): void {
    globalThis.history.back();
  }

  save(): void {
    this.isSaving.set(true);
    const film = this.filmFormService.getFilm(this.editForm);
    if (film.id === null) {
      this.subscribeToSaveResponse(this.filmService.create(film));
    } else {
      this.subscribeToSaveResponse(this.filmService.update(film));
    }
  }

  protected subscribeToSaveResponse(result: Observable<IFilm | null>): void {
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

  protected updateForm(film: IFilm): void {
    this.film = film;
    this.filmFormService.resetForm(this.editForm, film);
  }
}
