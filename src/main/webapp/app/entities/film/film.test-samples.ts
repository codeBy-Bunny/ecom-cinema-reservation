import dayjs from 'dayjs/esm';

import { IFilm, NewFilm } from './film.model';

export const sampleWithRequiredData: IFilm = {
  id: 18989,
  titre: 'diplomate que boum',
  duree: 20148,
  genre: 'HORREUR',
};

export const sampleWithPartialData: IFilm = {
  id: 14449,
  titre: 'hi',
  description: 'atteindre moderne si',
  duree: 31919,
  dateSortie: dayjs('2026-10-15'),
  genre: 'HORREUR',
};

export const sampleWithFullData: IFilm = {
  id: 2273,
  titre: 'approfondir chef d’autant que',
  description: 'probablement',
  duree: 31656,
  dateSortie: dayjs('2026-10-15'),
  genre: 'DRAME',
};

export const sampleWithNewData: NewFilm = {
  titre: 'biathlète derechef ding',
  duree: 545,
  genre: 'ACTION',
  id: null,
};

Object.freeze(sampleWithNewData);
Object.freeze(sampleWithRequiredData);
Object.freeze(sampleWithPartialData);
Object.freeze(sampleWithFullData);
