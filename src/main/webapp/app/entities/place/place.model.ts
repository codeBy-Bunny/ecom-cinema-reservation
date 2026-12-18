export interface IPlace {
  id: number;
  numero?: number | null;
  rangee?: string | null;
}

export type NewPlace = Omit<IPlace, 'id'> & { id: null };
