import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { DATE_FORMAT } from 'app/config';
import { IFilm } from '../film.model';
import { sampleWithFullData, sampleWithNewData, sampleWithPartialData, sampleWithRequiredData } from '../film.test-samples';

import { FilmService, RestFilm } from './film.service';

const requireRestSample: RestFilm = {
  ...sampleWithRequiredData,
  dateSortie: sampleWithRequiredData.dateSortie?.format(DATE_FORMAT),
};

describe('Film Service', () => {
  let service: FilmService;
  let httpMock: HttpTestingController;
  let expectedResult: IFilm | IFilm[] | boolean | null;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClientTesting()],
    });
    expectedResult = null;
    service = TestBed.inject(FilmService);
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

    it('should create a Film', () => {
      const film = { ...sampleWithNewData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.create(film).subscribe(resp => (expectedResult = resp));

      const req = httpMock.expectOne({ method: 'POST' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should update a Film', () => {
      const film = { ...sampleWithRequiredData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.update(film).subscribe(resp => (expectedResult = resp));

      const req = httpMock.expectOne({ method: 'PUT' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should partial update a Film', () => {
      const patchObject = { ...sampleWithPartialData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.partialUpdate(patchObject).subscribe(resp => (expectedResult = resp));

      const req = httpMock.expectOne({ method: 'PATCH' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should return a list of Film', () => {
      const returnedFromService = { ...requireRestSample };

      const expected = { ...sampleWithRequiredData };

      service.query().subscribe(resp => (expectedResult = resp.body));

      const req = httpMock.expectOne({ method: 'GET' });
      req.flush([returnedFromService]);
      expect(expectedResult).toMatchObject([expected]);
    });

    it('should delete a Film', () => {
      service.delete(123).subscribe();

      const requests = httpMock.match({ method: 'DELETE' });
      expect(requests).toHaveLength(1);
    });

    it('should handle exceptions for searching a Film', () => {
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

    describe('addFilmToCollectionIfMissing', () => {
      it('should add a Film to an empty array', () => {
        const film: IFilm = sampleWithRequiredData;
        expectedResult = service.addFilmToCollectionIfMissing([], film);
        expect(expectedResult).toEqual([film]);
      });

      it('should not add a Film to an array that contains it', () => {
        const film: IFilm = sampleWithRequiredData;
        const filmCollection: IFilm[] = [
          {
            ...film,
          },
          sampleWithPartialData,
        ];
        expectedResult = service.addFilmToCollectionIfMissing(filmCollection, film);
        expect(expectedResult).toHaveLength(2);
      });

      it("should add a Film to an array that doesn't contain it", () => {
        const film: IFilm = sampleWithRequiredData;
        const filmCollection: IFilm[] = [sampleWithPartialData];
        expectedResult = service.addFilmToCollectionIfMissing(filmCollection, film);
        expect(expectedResult).toHaveLength(2);
        expect(expectedResult).toContain(film);
      });

      it('should add only unique Film to an array', () => {
        const filmArray: IFilm[] = [sampleWithRequiredData, sampleWithPartialData, sampleWithFullData];
        const filmCollection: IFilm[] = [sampleWithRequiredData];
        expectedResult = service.addFilmToCollectionIfMissing(filmCollection, ...filmArray);
        expect(expectedResult).toHaveLength(3);
      });

      it('should accept varargs', () => {
        const film: IFilm = sampleWithRequiredData;
        const film2: IFilm = sampleWithPartialData;
        expectedResult = service.addFilmToCollectionIfMissing([], film, film2);
        expect(expectedResult).toEqual([film, film2]);
      });

      it('should accept null and undefined values', () => {
        const film: IFilm = sampleWithRequiredData;
        expectedResult = service.addFilmToCollectionIfMissing([], null, film, undefined);
        expect(expectedResult).toEqual([film]);
      });

      it('should return initial array if no Film is added', () => {
        const filmCollection: IFilm[] = [sampleWithRequiredData];
        expectedResult = service.addFilmToCollectionIfMissing(filmCollection, undefined, null);
        expect(expectedResult).toEqual(filmCollection);
      });
    });

    describe('compareFilm', () => {
      it('should return true if both entities are null', () => {
        const entity1 = null;
        const entity2 = null;

        const compareResult = service.compareFilm(entity1, entity2);

        expect(compareResult).toEqual(true);
      });

      it('should return false if one entity is null', () => {
        const entity1 = { id: 10263 };
        const entity2 = null;

        const compareResult1 = service.compareFilm(entity1, entity2);
        const compareResult2 = service.compareFilm(entity2, entity1);

        expect(compareResult1).toEqual(false);
        expect(compareResult2).toEqual(false);
      });

      it('should return false if primaryKey differs', () => {
        const entity1 = { id: 10263 };
        const entity2 = { id: 16736 };

        const compareResult1 = service.compareFilm(entity1, entity2);
        const compareResult2 = service.compareFilm(entity2, entity1);

        expect(compareResult1).toEqual(false);
        expect(compareResult2).toEqual(false);
      });

      it('should return true if primaryKey matches', () => {
        const entity1 = { id: 10263 };
        const entity2 = { id: 10263 };

        const compareResult1 = service.compareFilm(entity1, entity2);
        const compareResult2 = service.compareFilm(entity2, entity1);

        expect(compareResult1).toEqual(true);
        expect(compareResult2).toEqual(true);
      });
    });
  });

  afterEach(() => {
    httpMock.verify();
  });
});
