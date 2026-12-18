import { IPlace, NewPlace } from './place.model';

export const sampleWithRequiredData: IPlace = {
  id: 28567,
  numero: 29668,
  rangee: 'aimable',
};

export const sampleWithPartialData: IPlace = {
  id: 1871,
  numero: 5997,
  rangee: 'ah',
};

export const sampleWithFullData: IPlace = {
  id: 14961,
  numero: 10080,
  rangee: 'tandis que',
};

export const sampleWithNewData: NewPlace = {
  numero: 4063,
  rangee: 'sans que commis',
  id: null,
};

Object.freeze(sampleWithNewData);
Object.freeze(sampleWithRequiredData);
Object.freeze(sampleWithPartialData);
Object.freeze(sampleWithFullData);
