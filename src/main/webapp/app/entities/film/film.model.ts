import dayjs from 'dayjs/esm';

import { Genre } from 'app/entities/enumerations/genre.model';

export interface IFilm {
  id: number;
  titre?: string | null;
  description?: string | null;
  duree?: number | null;
  dateSortie?: dayjs.Dayjs | null;
  genre?: keyof typeof Genre | null;
}

export type NewFilm = Omit<IFilm, 'id'> & { id: null };
