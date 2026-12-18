import dayjs from 'dayjs/esm';

import { ITicket, NewTicket } from './ticket.model';

export const sampleWithRequiredData: ITicket = {
  id: 12568,
  codeTicket: 'âcre',
  dateCreation: dayjs('2026-10-16T04:54'),
};

export const sampleWithPartialData: ITicket = {
  id: 5887,
  codeTicket: 'secouriste responsable mener',
  dateCreation: dayjs('2026-10-15T11:41'),
};

export const sampleWithFullData: ITicket = {
  id: 14664,
  codeTicket: 'afin que avant',
  dateCreation: dayjs('2026-10-15T19:44'),
};

export const sampleWithNewData: NewTicket = {
  codeTicket: 'turquoise débile',
  dateCreation: dayjs('2026-10-15T19:05'),
  id: null,
};

Object.freeze(sampleWithNewData);
Object.freeze(sampleWithRequiredData);
Object.freeze(sampleWithPartialData);
Object.freeze(sampleWithFullData);
