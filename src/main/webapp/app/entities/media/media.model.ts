import { TypeMedia } from 'app/entities/enumerations/type-media.model';
import { IFilm } from 'app/entities/film/film.model';

export interface IMedia {
  id: number;
  url?: string | null;
  titre?: string | null;
  ordre?: number | null;
  principal?: boolean | null;
  type?: keyof typeof TypeMedia | null;
  film?: IFilm | null;
}

export type NewMedia = Omit<IMedia, 'id'> & { id: null };
