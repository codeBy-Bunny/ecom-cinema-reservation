import dayjs from 'dayjs/esm';

import { IReservation, NewReservation } from './reservation.model';

export const sampleWithRequiredData: IReservation = {
  id: 30105,
  dateReservation: dayjs('2026-10-15T23:59'),
  statut: 'EN_ATTENTE',
};

export const sampleWithPartialData: IReservation = {
  id: 23424,
  dateReservation: dayjs('2026-10-15T21:33'),
  statut: 'CONFIRMEE',
  montantTotal: 20079.45,
};

export const sampleWithFullData: IReservation = {
  id: 27073,
  dateReservation: dayjs('2026-10-15T16:29'),
  statut: 'CONFIRMEE',
  montantTotal: 4400.88,
};

export const sampleWithNewData: NewReservation = {
  dateReservation: dayjs('2026-10-15T17:57'),
  statut: 'ANNULEE',
  id: null,
};

Object.freeze(sampleWithNewData);
Object.freeze(sampleWithRequiredData);
Object.freeze(sampleWithPartialData);
Object.freeze(sampleWithFullData);
