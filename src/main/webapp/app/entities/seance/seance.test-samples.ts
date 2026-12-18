import dayjs from 'dayjs/esm';

import { ISeance, NewSeance } from './seance.model';

export const sampleWithRequiredData: ISeance = {
  id: 1537,
  date: dayjs('2026-10-15'),
  creneau: 'C18H00',
  prix: 21739.8,
  statut: 'TERMINEE',
};

export const sampleWithPartialData: ISeance = {
  id: 20009,
  date: dayjs('2026-10-16'),
  creneau: 'C18H00',
  prix: 28961.71,
  statut: 'ANNULEE',
};

export const sampleWithFullData: ISeance = {
  id: 15332,
  date: dayjs('2026-10-15'),
  creneau: 'C18H00',
  prix: 4919.03,
  statut: 'PROGRAMMEE',
};

export const sampleWithNewData: NewSeance = {
  date: dayjs('2026-10-16'),
  creneau: 'C10H00',
  prix: 30739.04,
  statut: 'ANNULEE',
  id: null,
};

Object.freeze(sampleWithNewData);
Object.freeze(sampleWithRequiredData);
Object.freeze(sampleWithPartialData);
Object.freeze(sampleWithFullData);
