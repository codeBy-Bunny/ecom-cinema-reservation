import dayjs from 'dayjs/esm';

import { IUserManagement, NewUserManagement } from './user-management.model';

export const sampleWithRequiredData: IUserManagement = {
  login: 'Quentin.Petit',
  email: 'Julia5@hotmail.fr',
};

export const sampleWithPartialData: IUserManagement = {
  id: 2737,
  login: 'Fabrice_Jean32',
  firstName: 'Miriam',
  lastName: 'Marchal',
  email: 'Eudes.Dumont@gmail.com',
  activated: false,
  imageUrl: 'bang présidence',
  lastModifiedDate: dayjs('2026-10-08T22:48'),
};

export const sampleWithFullData: IUserManagement = {
  id: 26558,
  login: 'Anastasie72',
  firstName: 'Jocelyne',
  lastName: 'Blanc',
  email: 'Serge_Andre65@hotmail.fr',
  activated: false,
  imageUrl: 'de sorte que assurément en decà de',
  createdBy: 'aux alentours de admirablement',
  createdDate: dayjs('2026-10-08T22:52'),
  lastModifiedBy: 'de manière à ce que sédentaire deçà',
  lastModifiedDate: dayjs('2026-10-08T18:45'),
};

export const sampleWithNewData: NewUserManagement = {
  email: 'Gontran82@yahoo.fr',
  login: null,
};

Object.freeze(sampleWithNewData);
Object.freeze(sampleWithRequiredData);
Object.freeze(sampleWithPartialData);
Object.freeze(sampleWithFullData);
