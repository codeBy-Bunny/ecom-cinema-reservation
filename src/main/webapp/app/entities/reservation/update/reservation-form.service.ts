import { Service } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';

import dayjs from 'dayjs/esm';

import { DATE_TIME_FORMAT } from 'app/config';
import { IReservation, NewReservation } from '../reservation.model';

/**
 * A partial Type with required key is used as form input.
 */
type PartialWithRequiredKeyOf<T extends { id: unknown }> = Partial<Omit<T, 'id'>> & { id: T['id'] };

/**
 * Type for createFormGroup and resetForm argument.
 * It accepts IReservation for edit and NewReservationFormGroupInput for create.
 */
type ReservationFormGroupInput = IReservation | PartialWithRequiredKeyOf<NewReservation>;

/**
 * Type that converts some properties for forms.
 */
type FormValueOf<T extends IReservation | NewReservation> = Omit<T, 'dateReservation'> & {
  dateReservation?: string | null;
};

type ReservationFormRawValue = FormValueOf<IReservation>;

type NewReservationFormRawValue = FormValueOf<NewReservation>;

type ReservationFormDefaults = Pick<NewReservation, 'id' | 'dateReservation'>;

type ReservationFormGroupContent = {
  id: FormControl<ReservationFormRawValue['id'] | NewReservation['id']>;
  dateReservation: FormControl<ReservationFormRawValue['dateReservation']>;
  statut: FormControl<ReservationFormRawValue['statut']>;
  montantTotal: FormControl<ReservationFormRawValue['montantTotal']>;
  user: FormControl<ReservationFormRawValue['user']>;
};

export type ReservationFormGroup = FormGroup<ReservationFormGroupContent>;

@Service()
export class ReservationFormService {
  createReservationFormGroup(reservation?: ReservationFormGroupInput): ReservationFormGroup {
    const reservationRawValue = this.convertReservationToReservationRawValue({
      ...this.getFormDefaults(),
      ...(reservation ?? { id: null }),
    });

    return new FormGroup<ReservationFormGroupContent>({
      id: new FormControl(
        { value: reservationRawValue.id, disabled: true },
        {
          nonNullable: true,
          validators: [Validators.required],
        },
      ),
      dateReservation: new FormControl(reservationRawValue.dateReservation, {
        validators: [Validators.required],
      }),
      statut: new FormControl(reservationRawValue.statut, {
        validators: [Validators.required],
      }),
      montantTotal: new FormControl(reservationRawValue.montantTotal),
      user: new FormControl(reservationRawValue.user, {
        validators: [Validators.required],
      }),
    });
  }

  getReservation(form: ReservationFormGroup): IReservation | NewReservation {
    return this.convertReservationRawValueToReservation(form.getRawValue());
  }

  resetForm(form: ReservationFormGroup, reservation: ReservationFormGroupInput): void {
    const reservationRawValue = this.convertReservationToReservationRawValue({ ...this.getFormDefaults(), ...reservation });
    form.reset({
      ...reservationRawValue,
      id: { value: reservationRawValue.id, disabled: true },
    });
  }

  private getFormDefaults(): ReservationFormDefaults {
    const currentTime = dayjs();

    return {
      id: null,
      dateReservation: currentTime,
    };
  }

  private convertReservationRawValueToReservation(
    rawReservation: ReservationFormRawValue | NewReservationFormRawValue,
  ): IReservation | NewReservation {
    return {
      ...rawReservation,
      dateReservation: dayjs(rawReservation.dateReservation, DATE_TIME_FORMAT),
    };
  }

  private convertReservationToReservationRawValue(
    reservation: IReservation | (Partial<NewReservation> & ReservationFormDefaults),
  ): ReservationFormRawValue | PartialWithRequiredKeyOf<NewReservationFormRawValue> {
    return {
      ...reservation,
      dateReservation: reservation.dateReservation ? reservation.dateReservation.format(DATE_TIME_FORMAT) : undefined,
    };
  }
}
