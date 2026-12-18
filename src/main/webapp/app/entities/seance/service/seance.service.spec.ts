import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { DATE_FORMAT } from 'app/config';
import { ISeance } from '../seance.model';
import { sampleWithFullData, sampleWithNewData, sampleWithPartialData, sampleWithRequiredData } from '../seance.test-samples';

import { RestSeance, SeanceService } from './seance.service';

const requireRestSample: RestSeance = {
  ...sampleWithRequiredData,
  date: sampleWithRequiredData.date?.format(DATE_FORMAT),
};

describe('Seance Service', () => {
  let service: SeanceService;
  let httpMock: HttpTestingController;
  let expectedResult: ISeance | ISeance[] | boolean | null;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClientTesting()],
    });
    expectedResult = null;
    service = TestBed.inject(SeanceService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  describe('Service methods', () => {
    it('should find an element', () => {
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.find(123).subscribe(resp => (expectedResult = resp));

      const req = httpMock.expectOne({ method: 'GET' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should create a Seance', () => {
      const seance = { ...sampleWithNewData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.create(seance).subscribe(resp => (expectedResult = resp));

      const req = httpMock.expectOne({ method: 'POST' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should update a Seance', () => {
      const seance = { ...sampleWithRequiredData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.update(seance).subscribe(resp => (expectedResult = resp));

      const req = httpMock.expectOne({ method: 'PUT' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should partial update a Seance', () => {
      const patchObject = { ...sampleWithPartialData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.partialUpdate(patchObject).subscribe(resp => (expectedResult = resp));

      const req = httpMock.expectOne({ method: 'PATCH' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should return a list of Seance', () => {
      const returnedFromService = { ...requireRestSample };

      const expected = { ...sampleWithRequiredData };

      service.query().subscribe(resp => (expectedResult = resp.body));

      const req = httpMock.expectOne({ method: 'GET' });
      req.flush([returnedFromService]);
      expect(expectedResult).toMatchObject([expected]);
    });

    it('should delete a Seance', () => {
      service.delete(123).subscribe();

      const requests = httpMock.match({ method: 'DELETE' });
      expect(requests).toHaveLength(1);
    });

    it('should handle exceptions for searching a Seance', () => {
      const queryObject: any = {
        page: 0,
        size: 20,
        query: '',
        sort: [],
      };
      service.search(queryObject).subscribe(() => expectedResult);

      const req = httpMock.expectOne({ method: 'GET' });
      req.flush(null, { status: 500, statusText: 'Internal Server Error' });
      expect(expectedResult).toBeNull();
    });

    describe('addSeanceToCollectionIfMissing', () => {
      it('should add a Seance to an empty array', () => {
        const seance: ISeance = sampleWithRequiredData;
        expectedResult = service.addSeanceToCollectionIfMissing([], seance);
        expect(expectedResult).toEqual([seance]);
      });

      it('should not add a Seance to an array that contains it', () => {
        const seance: ISeance = sampleWithRequiredData;
        const seanceCollection: ISeance[] = [
          {
            ...seance,
          },
          sampleWithPartialData,
        ];
        expectedResult = service.addSeanceToCollectionIfMissing(seanceCollection, seance);
        expect(expectedResult).toHaveLength(2);
      });

      it("should add a Seance to an array that doesn't contain it", () => {
        const seance: ISeance = sampleWithRequiredData;
        const seanceCollection: ISeance[] = [sampleWithPartialData];
        expectedResult = service.addSeanceToCollectionIfMissing(seanceCollection, seance);
        expect(expectedResult).toHaveLength(2);
        expect(expectedResult).toContain(seance);
      });

      it('should add only unique Seance to an array', () => {
        const seanceArray: ISeance[] = [sampleWithRequiredData, sampleWithPartialData, sampleWithFullData];
        const seanceCollection: ISeance[] = [sampleWithRequiredData];
        expectedResult = service.addSeanceToCollectionIfMissing(seanceCollection, ...seanceArray);
        expect(expectedResult).toHaveLength(3);
      });

      it('should accept varargs', () => {
        const seance: ISeance = sampleWithRequiredData;
        const seance2: ISeance = sampleWithPartialData;
        expectedResult = service.addSeanceToCollectionIfMissing([], seance, seance2);
        expect(expectedResult).toEqual([seance, seance2]);
      });

      it('should accept null and undefined values', () => {
        const seance: ISeance = sampleWithRequiredData;
        expectedResult = service.addSeanceToCollectionIfMissing([], null, seance, undefined);
        expect(expectedResult).toEqual([seance]);
      });

      it('should return initial array if no Seance is added', () => {
        const seanceCollection: ISeance[] = [sampleWithRequiredData];
        expectedResult = service.addSeanceToCollectionIfMissing(seanceCollection, undefined, null);
        expect(expectedResult).toEqual(seanceCollection);
      });
    });

    describe('compareSeance', () => {
      it('should return true if both entities are null', () => {
        const entity1 = null;
        const entity2 = null;

        const compareResult = service.compareSeance(entity1, entity2);

        expect(compareResult).toEqual(true);
      });

      it('should return false if one entity is null', () => {
        const entity1 = { id: 2177 };
        const entity2 = null;

        const compareResult1 = service.compareSeance(entity1, entity2);
        const compareResult2 = service.compareSeance(entity2, entity1);

        expect(compareResult1).toEqual(false);
        expect(compareResult2).toEqual(false);
      });

      it('should return false if primaryKey differs', () => {
        const entity1 = { id: 2177 };
        const entity2 = { id: 2951 };

        const compareResult1 = service.compareSeance(entity1, entity2);
        const compareResult2 = service.compareSeance(entity2, entity1);

        expect(compareResult1).toEqual(false);
        expect(compareResult2).toEqual(false);
      });

      it('should return true if primaryKey matches', () => {
        const entity1 = { id: 2177 };
        const entity2 = { id: 2177 };

        const compareResult1 = service.compareSeance(entity1, entity2);
        const compareResult2 = service.compareSeance(entity2, entity1);

        expect(compareResult1).toEqual(true);
        expect(compareResult2).toEqual(true);
      });
    });
  });

  afterEach(() => {
    httpMock.verify();
  });
});
