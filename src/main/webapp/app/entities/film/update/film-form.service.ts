import { Service } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';

import { IFilm, NewFilm } from '../film.model';

/**
 * A partial Type with required key is used as form input.
 */
type PartialWithRequiredKeyOf<T extends { id: unknown }> = Partial<Omit<T, 'id'>> & { id: T['id'] };

/**
 * Type for createFormGroup and resetForm argument.
 * It accepts IFilm for edit and NewFilmFormGroupInput for create.
 */
type FilmFormGroupInput = IFilm | PartialWithRequiredKeyOf<NewFilm>;

type FilmFormDefaults = Pick<NewFilm, 'id'>;

type FilmFormGroupContent = {
  id: FormControl<IFilm['id'] | NewFilm['id']>;
  titre: FormControl<IFilm['titre']>;
  description: FormControl<IFilm['description']>;
  duree: FormControl<IFilm['duree']>;
  dateSortie: FormControl<IFilm['dateSortie']>;
  genre: FormControl<IFilm['genre']>;
};

export type FilmFormGroup = FormGroup<FilmFormGroupContent>;

@Service()
export class FilmFormService {
  createFilmFormGroup(film?: FilmFormGroupInput): FilmFormGroup {
    const filmRawValue = {
      ...this.getFormDefaults(),
      ...(film ?? { id: null }),
    };

    return new FormGroup<FilmFormGroupContent>({
      id: new FormControl(
        { value: filmRawValue.id, disabled: true },
        {
          nonNullable: true,
          validators: [Validators.required],
        },
      ),
      titre: new FormControl(filmRawValue.titre, {
        validators: [Validators.required],
      }),
      description: new FormControl(filmRawValue.description),
      duree: new FormControl(filmRawValue.duree, {
        validators: [Validators.required],
      }),
      dateSortie: new FormControl(filmRawValue.dateSortie),
      genre: new FormControl(filmRawValue.genre, {
        validators: [Validators.required],
      }),
    });
  }

  getFilm(form: FilmFormGroup): IFilm | NewFilm {
    return form.getRawValue();
  }

  resetForm(form: FilmFormGroup, film: FilmFormGroupInput): void {
    const filmRawValue = { ...this.getFormDefaults(), ...film };
    form.reset({
      ...filmRawValue,
      id: { value: filmRawValue.id, disabled: true },
    });
  }

  private getFormDefaults(): FilmFormDefaults {
    return {
      id: null,
    };
  }
}
