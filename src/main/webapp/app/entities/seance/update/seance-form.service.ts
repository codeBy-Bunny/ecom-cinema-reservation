import { Service } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';

import { ISeance, NewSeance } from '../seance.model';

/**
 * A partial Type with required key is used as form input.
 */
type PartialWithRequiredKeyOf<T extends { id: unknown }> = Partial<Omit<T, 'id'>> & { id: T['id'] };

/**
 * Type for createFormGroup and resetForm argument.
 * It accepts ISeance for edit and NewSeanceFormGroupInput for create.
 */
type SeanceFormGroupInput = ISeance | PartialWithRequiredKeyOf<NewSeance>;

type SeanceFormDefaults = Pick<NewSeance, 'id'>;

type SeanceFormGroupContent = {
  id: FormControl<ISeance['id'] | NewSeance['id']>;
  date: FormControl<ISeance['date']>;
  creneau: FormControl<ISeance['creneau']>;
  prix: FormControl<ISeance['prix']>;
  statut: FormControl<ISeance['statut']>;
  film: FormControl<ISeance['film']>;
};

export type SeanceFormGroup = FormGroup<SeanceFormGroupContent>;

@Service()
export class SeanceFormService {
  createSeanceFormGroup(seance?: SeanceFormGroupInput): SeanceFormGroup {
    const seanceRawValue = {
      ...this.getFormDefaults(),
      ...(seance ?? { id: null }),
    };

    return new FormGroup<SeanceFormGroupContent>({
      id: new FormControl(
        { value: seanceRawValue.id, disabled: true },
        {
          nonNullable: true,
          validators: [Validators.required],
        },
      ),
      date: new FormControl(seanceRawValue.date, {
        validators: [Validators.required],
      }),
      creneau: new FormControl(seanceRawValue.creneau, {
        validators: [Validators.required],
      }),
      prix: new FormControl(seanceRawValue.prix, {
        validators: [Validators.required],
      }),
      statut: new FormControl(seanceRawValue.statut, {
        validators: [Validators.required],
      }),
      film: new FormControl(seanceRawValue.film, {
        validators: [Validators.required],
      }),
    });
  }

  getSeance(form: SeanceFormGroup): ISeance | NewSeance {
    return form.getRawValue();
  }

  resetForm(form: SeanceFormGroup, seance: SeanceFormGroupInput): void {
    const seanceRawValue = { ...this.getFormDefaults(), ...seance };
    form.reset({
      ...seanceRawValue,
      id: { value: seanceRawValue.id, disabled: true },
    });
  }

  private getFormDefaults(): SeanceFormDefaults {
    return {
      id: null,
    };
  }
}
