import dayjs from 'dayjs/esm';

import { IPlace } from 'app/entities/place/place.model';
import { IReservation } from 'app/entities/reservation/reservation.model';
import { ISeance } from 'app/entities/seance/seance.model';

export interface ITicket {
  id: number;
  codeTicket?: string | null;
  dateCreation?: dayjs.Dayjs | null;
  reservation?: IReservation | null;
  seance?: ISeance | null;
  place?: IPlace | null;
}

export type NewTicket = Omit<ITicket, 'id'> & { id: null };
