import { IMedia, NewMedia } from './media.model';

export const sampleWithRequiredData: IMedia = {
  id: 18219,
  url: 'https://simple-membre-a-vie.eu',
  type: 'VIDEO',
};

export const sampleWithPartialData: IMedia = {
  id: 7907,
  url: 'https://incalculable-corps-enseignant.name',
  titre: 'intrépide membre titulaire vouh',
  principal: false,
  type: 'IMAGE',
};

export const sampleWithFullData: IMedia = {
  id: 26400,
  url: 'https://immense-commissionnaire.info/',
  titre: 'aux alentours de',
  ordre: 21104,
  principal: true,
  type: 'VIDEO',
};

export const sampleWithNewData: NewMedia = {
  url: 'https://calme-juriste.eu',
  type: 'IMAGE',
  id: null,
};

Object.freeze(sampleWithNewData);
Object.freeze(sampleWithRequiredData);
Object.freeze(sampleWithPartialData);
Object.freeze(sampleWithFullData);
