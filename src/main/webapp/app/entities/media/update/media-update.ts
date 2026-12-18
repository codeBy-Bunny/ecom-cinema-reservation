import { HttpResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { Observable, finalize, map, switchMap } from 'rxjs';

import { IFilm } from 'app/entities/film/film.model';
import { FilmService } from 'app/entities/film/service/film.service';
import { AlertError } from 'app/shared/alert';
import { IMedia } from '../media.model';
import { MediaService } from '../service/media.service';

import { MediaFormGroup, MediaFormService } from './media-form.service';

@Component({
  selector: 'jhi-media-update',
  templateUrl: './media-update.html',
  imports: [FontAwesomeModule, AlertError, ReactiveFormsModule],
})
export class MediaUpdate implements OnInit {
  readonly isSaving = signal(false);
  readonly uploadError = signal('');
  selectedFile: File | null = null;
  media: IMedia | null = null;

  filmsSharedCollection = signal<IFilm[]>([]);

  protected mediaService = inject(MediaService);
  protected mediaFormService = inject(MediaFormService);
  protected filmService = inject(FilmService);
  protected activatedRoute = inject(ActivatedRoute);

  // eslint-disable-next-line @typescript-eslint/member-ordering
  editForm: MediaFormGroup = this.mediaFormService.createMediaFormGroup();

  compareFilm = (o1: IFilm | null, o2: IFilm | null): boolean => this.filmService.compareFilm(o1, o2);

  ngOnInit(): void {
    // URL is populated automatically after a successful S3 upload.
    this.editForm.controls.url.clearValidators();
    this.editForm.controls.url.updateValueAndValidity();
    this.activatedRoute.data.subscribe(({ media }) => {
      this.media = media;
      if (media) {
        this.updateForm(media);
      }
      if (!media) {
        this.editForm.controls.type.setValue('IMAGE');
      }

      this.loadRelationshipsOptions();
    });
  }

  previousState(): void {
    globalThis.history.back();
  }

  selectFile(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    this.selectedFile = file;
    this.uploadError.set('');
    if (file && (file.size > 5 * 1024 * 1024 || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type))) {
      this.selectedFile = null;
      this.uploadError.set('Choisissez une image JPG, PNG ou WebP de 5 Mo maximum.');
      input.value = '';
    }
  }

  save(): void {
    this.uploadError.set('');
    if (this.editForm.invalid || this.isSaving()) {
      return;
    }

    // A new Media must have an uploaded S3 image.
    // An existing Media can be edited without changing its image.
    if (!this.selectedFile) {
      if (this.editForm.controls.id.value === null) {
        this.uploadError.set('Sélectionnez une image avant de sauvegarder.');
        return;
      }
      this.isSaving.set(true);
      this.subscribeToSaveResponse(this.persistMedia());
      return;
    }

    this.isSaving.set(true);
    this.subscribeToSaveResponse(
      this.mediaService.uploadImage(this.selectedFile).pipe(
        switchMap(({ url }) => {
          this.editForm.controls.url.setValue(url);
          this.editForm.controls.type.setValue('IMAGE');
          return this.persistMedia();
        }),
      ),
    );
  }

  private persistMedia(): Observable<IMedia> {
    const media = this.mediaFormService.getMedia(this.editForm);
    return media.id === null ? this.mediaService.create(media) : this.mediaService.update(media);
  }

  protected subscribeToSaveResponse(result: Observable<IMedia | null>): void {
    result.pipe(finalize(() => this.onSaveFinalize())).subscribe({
      next: () => this.onSaveSuccess(),
      error: () => this.onSaveError(),
    });
  }

  protected onSaveSuccess(): void {
    this.previousState();
  }

  protected onSaveError(): void {
    this.uploadError.set('Enregistrement impossible. Vérifiez la connexion S3 et les autorisations, puis réessayez.');
  }

  protected onSaveFinalize(): void {
    this.isSaving.set(false);
  }

  protected updateForm(media: IMedia): void {
    this.media = media;
    this.mediaFormService.resetForm(this.editForm, media);

    this.filmsSharedCollection.update(films => this.filmService.addFilmToCollectionIfMissing<IFilm>(films, media.film));
  }

  protected loadRelationshipsOptions(): void {
    this.filmService
      .query()
      .pipe(map((res: HttpResponse<IFilm[]>) => res.body ?? []))
      .pipe(map((films: IFilm[]) => this.filmService.addFilmToCollectionIfMissing<IFilm>(films, this.media?.film)))
      .subscribe((films: IFilm[]) => this.filmsSharedCollection.set(films));
  }
}
