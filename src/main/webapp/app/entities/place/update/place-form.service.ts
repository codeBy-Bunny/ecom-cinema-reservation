import { Service } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';

import { IPlace, NewPlace } from '../place.model';

/**
 * A partial Type with required key is used as form input.
 */
type PartialWithRequiredKeyOf<T extends { id: unknown }> = Partial<Omit<T, 'id'>> & { id: T['id'] };

/**
 * Type for createFormGroup and resetForm argument.
 * It accepts IPlace for edit and NewPlaceFormGroupInput for create.
 */
type PlaceFormGroupInput = IPlace | PartialWithRequiredKeyOf<NewPlace>;

type PlaceFormDefaults = Pick<NewPlace, 'id'>;

type PlaceFormGroupContent = {
  id: FormControl<IPlace['id'] | NewPlace['id']>;
  numero: FormControl<IPlace['numero']>;
  rangee: FormControl<IPlace['rangee']>;
};

export type PlaceFormGroup = FormGroup<PlaceFormGroupContent>;

@Service()
export class PlaceFormService {
  createPlaceFormGroup(place?: PlaceFormGroupInput): PlaceFormGroup {
    const placeRawValue = {
      ...this.getFormDefaults(),
      ...(place ?? { id: null }),
    };

    return new FormGroup<PlaceFormGroupContent>({
      id: new FormControl(
        { value: placeRawValue.id, disabled: true },
        {
          nonNullable: true,
          validators: [Validators.required],
        },
      ),
      numero: new FormControl(placeRawValue.numero, {
        validators: [Validators.required],
      }),
      rangee: new FormControl(placeRawValue.rangee, {
        validators: [Validators.required],
      }),
    });
  }

  getPlace(form: PlaceFormGroup): IPlace | NewPlace {
    return form.getRawValue();
  }

  resetForm(form: PlaceFormGroup, place: PlaceFormGroupInput): void {
    const placeRawValue = { ...this.getFormDefaults(), ...place };
    form.reset({
      ...placeRawValue,
      id: { value: placeRawValue.id, disabled: true },
    });
  }

  private getFormDefaults(): PlaceFormDefaults {
    return {
      id: null,
    };
  }
}
