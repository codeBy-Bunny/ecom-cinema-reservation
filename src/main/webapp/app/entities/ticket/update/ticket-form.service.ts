import { Service } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';

import dayjs from 'dayjs/esm';

import { DATE_TIME_FORMAT } from 'app/config';
import { ITicket, NewTicket } from '../ticket.model';

/**
 * A partial Type with required key is used as form input.
 */
type PartialWithRequiredKeyOf<T extends { id: unknown }> = Partial<Omit<T, 'id'>> & { id: T['id'] };

/**
 * Type for createFormGroup and resetForm argument.
 * It accepts ITicket for edit and NewTicketFormGroupInput for create.
 */
type TicketFormGroupInput = ITicket | PartialWithRequiredKeyOf<NewTicket>;

/**
 * Type that converts some properties for forms.
 */
type FormValueOf<T extends ITicket | NewTicket> = Omit<T, 'dateCreation'> & {
  dateCreation?: string | null;
};

type TicketFormRawValue = FormValueOf<ITicket>;

type NewTicketFormRawValue = FormValueOf<NewTicket>;

type TicketFormDefaults = Pick<NewTicket, 'id' | 'dateCreation'>;

type TicketFormGroupContent = {
  id: FormControl<TicketFormRawValue['id'] | NewTicket['id']>;
  codeTicket: FormControl<TicketFormRawValue['codeTicket']>;
  dateCreation: FormControl<TicketFormRawValue['dateCreation']>;
  reservation: FormControl<TicketFormRawValue['reservation']>;
  seance: FormControl<TicketFormRawValue['seance']>;
  place: FormControl<TicketFormRawValue['place']>;
};

export type TicketFormGroup = FormGroup<TicketFormGroupContent>;

@Service()
export class TicketFormService {
  createTicketFormGroup(ticket?: TicketFormGroupInput): TicketFormGroup {
    const ticketRawValue = this.convertTicketToTicketRawValue({
      ...this.getFormDefaults(),
      ...(ticket ?? { id: null }),
    });

    return new FormGroup<TicketFormGroupContent>({
      id: new FormControl(
        { value: ticketRawValue.id, disabled: true },
        {
          nonNullable: true,
          validators: [Validators.required],
        },
      ),
      codeTicket: new FormControl(ticketRawValue.codeTicket, {
        validators: [Validators.required],
      }),
      dateCreation: new FormControl(ticketRawValue.dateCreation, {
        validators: [Validators.required],
      }),
      reservation: new FormControl(ticketRawValue.reservation, {
        validators: [Validators.required],
      }),
      seance: new FormControl(ticketRawValue.seance, {
        validators: [Validators.required],
      }),
      place: new FormControl(ticketRawValue.place, {
        validators: [Validators.required],
      }),
    });
  }

  getTicket(form: TicketFormGroup): ITicket | NewTicket {
    return this.convertTicketRawValueToTicket(form.getRawValue());
  }

  resetForm(form: TicketFormGroup, ticket: TicketFormGroupInput): void {
    const ticketRawValue = this.convertTicketToTicketRawValue({ ...this.getFormDefaults(), ...ticket });
    form.reset({
      ...ticketRawValue,
      id: { value: ticketRawValue.id, disabled: true },
    });
  }

  private getFormDefaults(): TicketFormDefaults {
    const currentTime = dayjs();

    return {
      id: null,
      dateCreation: currentTime,
    };
  }

  private convertTicketRawValueToTicket(rawTicket: TicketFormRawValue | NewTicketFormRawValue): ITicket | NewTicket {
    return {
      ...rawTicket,
      dateCreation: dayjs(rawTicket.dateCreation, DATE_TIME_FORMAT),
    };
  }

  private convertTicketToTicketRawValue(
    ticket: ITicket | (Partial<NewTicket> & TicketFormDefaults),
  ): TicketFormRawValue | PartialWithRequiredKeyOf<NewTicketFormRawValue> {
    return {
      ...ticket,
      dateCreation: ticket.dateCreation ? ticket.dateCreation.format(DATE_TIME_FORMAT) : undefined,
    };
  }
}
