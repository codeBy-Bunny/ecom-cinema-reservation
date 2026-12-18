import dayjs from 'dayjs/esm';

import { Creneau } from 'app/entities/enumerations/creneau.model';
import { StatutSeance } from 'app/entities/enumerations/statut-seance.model';
import { IFilm } from 'app/entities/film/film.model';

export interface ISeance {
  id: number;
  date?: dayjs.Dayjs | null;
  creneau?: keyof typeof Creneau | null;
  prix?: number | null;
  statut?: keyof typeof StatutSeance | null;
  film?: IFilm | null;
  placesRestantes?: number | null;
}

export type NewSeance = Omit<ISeance, 'id'> & { id: null };
