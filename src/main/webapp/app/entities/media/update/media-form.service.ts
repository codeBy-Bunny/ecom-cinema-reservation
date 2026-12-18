import { Service } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';

import { IMedia, NewMedia } from '../media.model';

/**
 * A partial Type with required key is used as form input.
 */
type PartialWithRequiredKeyOf<T extends { id: unknown }> = Partial<Omit<T, 'id'>> & { id: T['id'] };

/**
 * Type for createFormGroup and resetForm argument.
 * It accepts IMedia for edit and NewMediaFormGroupInput for create.
 */
type MediaFormGroupInput = IMedia | PartialWithRequiredKeyOf<NewMedia>;

type MediaFormDefaults = Pick<NewMedia, 'id' | 'principal'>;

type MediaFormGroupContent = {
  id: FormControl<IMedia['id'] | NewMedia['id']>;
  url: FormControl<IMedia['url']>;
  titre: FormControl<IMedia['titre']>;
  ordre: FormControl<IMedia['ordre']>;
  principal: FormControl<IMedia['principal']>;
  type: FormControl<IMedia['type']>;
  film: FormControl<IMedia['film']>;
};

export type MediaFormGroup = FormGroup<MediaFormGroupContent>;

@Service()
export class MediaFormService {
  createMediaFormGroup(media?: MediaFormGroupInput): MediaFormGroup {
    const mediaRawValue = {
      ...this.getFormDefaults(),
      ...(media ?? { id: null }),
    };

    return new FormGroup<MediaFormGroupContent>({
      id: new FormControl(
        { value: mediaRawValue.id, disabled: true },
        {
          nonNullable: true,
          validators: [Validators.required],
        },
      ),
      url: new FormControl(mediaRawValue.url, {
        validators: [Validators.required],
      }),
      titre: new FormControl(mediaRawValue.titre),
      ordre: new FormControl(mediaRawValue.ordre),
      principal: new FormControl(mediaRawValue.principal),
      type: new FormControl(mediaRawValue.type, {
        validators: [Validators.required],
      }),
      film: new FormControl(mediaRawValue.film, {
        validators: [Validators.required],
      }),
    });
  }

  getMedia(form: MediaFormGroup): IMedia | NewMedia {
    return form.getRawValue();
  }

  resetForm(form: MediaFormGroup, media: MediaFormGroupInput): void {
    const mediaRawValue = { ...this.getFormDefaults(), ...media };
    form.reset({
      ...mediaRawValue,
      id: { value: mediaRawValue.id, disabled: true },
    });
  }

  private getFormDefaults(): MediaFormDefaults {
    return {
      id: null,
      principal: false,
    };
  }
}
