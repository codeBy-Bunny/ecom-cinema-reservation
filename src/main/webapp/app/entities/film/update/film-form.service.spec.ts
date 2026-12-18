import { beforeEach, describe, expect, it } from 'vitest';
import { TestBed } from '@angular/core/testing';

import { sampleWithNewData, sampleWithRequiredData } from '../film.test-samples';

import { FilmFormService } from './film-form.service';

describe('Film Form Service', () => {
  let service: FilmFormService;

  beforeEach(() => {
    service = TestBed.inject(FilmFormService);
  });

  describe('Service methods', () => {
    describe('createFilmFormGroup', () => {
      it('should create a new form with FormControl', () => {
        const formGroup = service.createFilmFormGroup();

        expect(formGroup.controls).toEqual(
          expect.objectContaining({
            id: expect.any(Object),
            titre: expect.any(Object),
            description: expect.any(Object),
            duree: expect.any(Object),
            dateSortie: expect.any(Object),
            genre: expect.any(Object),
          }),
        );
      });

      it('passing IFilm should create a new form with FormGroup', () => {
        const formGroup = service.createFilmFormGroup(sampleWithRequiredData);

        expect(formGroup.controls).toEqual(
          expect.objectContaining({
            id: expect.any(Object),
            titre: expect.any(Object),
            description: expect.any(Object),
            duree: expect.any(Object),
            dateSortie: expect.any(Object),
            genre: expect.any(Object),
          }),
        );
      });
    });

    describe('getFilm', () => {
      it('should return NewFilm for default Film initial value', () => {
        const formGroup = service.createFilmFormGroup(sampleWithNewData);

        const film = service.getFilm(formGroup);

        expect(film).toMatchObject(sampleWithNewData);
      });

      it('should return NewFilm for empty Film initial value', () => {
        const formGroup = service.createFilmFormGroup();

        const film = service.getFilm(formGroup);

        expect(film).toMatchObject({});
      });

      it('should return IFilm', () => {
        const formGroup = service.createFilmFormGroup(sampleWithRequiredData);

        const film = service.getFilm(formGroup);

        expect(film).toMatchObject(sampleWithRequiredData);
      });
    });

    describe('resetForm', () => {
      it('passing IFilm should not enable id FormControl', () => {
        const formGroup = service.createFilmFormGroup();
        expect(formGroup.controls.id.disabled).toBe(true);

        service.resetForm(formGroup, sampleWithRequiredData);

        expect(formGroup.controls.id.disabled).toBe(true);
      });

      it('passing NewFilm should disable id FormControl', () => {
        const formGroup = service.createFilmFormGroup(sampleWithRequiredData);
        expect(formGroup.controls.id.disabled).toBe(true);

        service.resetForm(formGroup, { id: null });

        expect(formGroup.controls.id.disabled).toBe(true);
      });
    });
  });
});
