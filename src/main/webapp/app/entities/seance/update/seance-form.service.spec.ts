import { beforeEach, describe, expect, it } from 'vitest';
import { TestBed } from '@angular/core/testing';

import { sampleWithNewData, sampleWithRequiredData } from '../seance.test-samples';

import { SeanceFormService } from './seance-form.service';

describe('Seance Form Service', () => {
  let service: SeanceFormService;

  beforeEach(() => {
    service = TestBed.inject(SeanceFormService);
  });

  describe('Service methods', () => {
    describe('createSeanceFormGroup', () => {
      it('should create a new form with FormControl', () => {
        const formGroup = service.createSeanceFormGroup();

        expect(formGroup.controls).toEqual(
          expect.objectContaining({
            id: expect.any(Object),
            date: expect.any(Object),
            creneau: expect.any(Object),
            prix: expect.any(Object),
            statut: expect.any(Object),
            film: expect.any(Object),
          }),
        );
      });

      it('passing ISeance should create a new form with FormGroup', () => {
        const formGroup = service.createSeanceFormGroup(sampleWithRequiredData);

        expect(formGroup.controls).toEqual(
          expect.objectContaining({
            id: expect.any(Object),
            date: expect.any(Object),
            creneau: expect.any(Object),
            prix: expect.any(Object),
            statut: expect.any(Object),
            film: expect.any(Object),
          }),
        );
      });
    });

    describe('getSeance', () => {
      it('should return NewSeance for default Seance initial value', () => {
        const formGroup = service.createSeanceFormGroup(sampleWithNewData);

        const seance = service.getSeance(formGroup);

        expect(seance).toMatchObject(sampleWithNewData);
      });

      it('should return NewSeance for empty Seance initial value', () => {
        const formGroup = service.createSeanceFormGroup();

        const seance = service.getSeance(formGroup);

        expect(seance).toMatchObject({});
      });

      it('should return ISeance', () => {
        const formGroup = service.createSeanceFormGroup(sampleWithRequiredData);

        const seance = service.getSeance(formGroup);

        expect(seance).toMatchObject(sampleWithRequiredData);
      });
    });

    describe('resetForm', () => {
      it('passing ISeance should not enable id FormControl', () => {
        const formGroup = service.createSeanceFormGroup();
        expect(formGroup.controls.id.disabled).toBe(true);

        service.resetForm(formGroup, sampleWithRequiredData);

        expect(formGroup.controls.id.disabled).toBe(true);
      });

      it('passing NewSeance should disable id FormControl', () => {
        const formGroup = service.createSeanceFormGroup(sampleWithRequiredData);
        expect(formGroup.controls.id.disabled).toBe(true);

        service.resetForm(formGroup, { id: null });

        expect(formGroup.controls.id.disabled).toBe(true);
      });
    });
  });
});
