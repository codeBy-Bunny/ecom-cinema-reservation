import dayjs from 'dayjs/esm';

import { StatutReservation } from 'app/entities/enumerations/statut-reservation.model';
import { IUser } from 'app/entities/user/user.model';

export interface IReservation {
  id: number;
  dateReservation?: dayjs.Dayjs | null;
  statut?: keyof typeof StatutReservation | null;
  montantTotal?: number | null;
  user?: Pick<IUser, 'id' | 'login'> | null;
}

export type NewReservation = Omit<IReservation, 'id'> & { id: null };
