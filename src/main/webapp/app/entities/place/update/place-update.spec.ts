import { beforeEach, describe, expect, it, vi } from 'vitest';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';

import { Subject, from, of } from 'rxjs';

import { IPlace } from '../place.model';
import { PlaceService } from '../service/place.service';

import { PlaceFormService } from './place-form.service';
import { PlaceUpdate } from './place-update';

describe('Place Management Update Component', () => {
  let comp: PlaceUpdate;
  let fixture: ComponentFixture<PlaceUpdate>;
  let activatedRoute: ActivatedRoute;
  let placeFormService: PlaceFormService;
  let placeService: PlaceService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClientTesting(),
        {
          provide: ActivatedRoute,
          useValue: {
            params: from([{}]),
          },
        },
      ],
    });

    fixture = TestBed.createComponent(PlaceUpdate);
    activatedRoute = TestBed.inject(ActivatedRoute);
    placeFormService = TestBed.inject(PlaceFormService);
    placeService = TestBed.inject(PlaceService);

    comp = fixture.componentInstance;
  });

  describe('ngOnInit', () => {
    it('should update editForm', () => {
      const place: IPlace = { id: 28041 };

      activatedRoute.data = of({ place });
      comp.ngOnInit();

      expect(comp.place).toEqual(place);
    });
  });

  describe('save', () => {
    it('should call update service on save for existing entity', () => {
      // GIVEN
      const saveSubject = new Subject<IPlace>();
      const place = { id: 20746 };
      vi.spyOn(placeFormService, 'getPlace').mockReturnValue(place);
      vi.spyOn(placeService, 'update').mockReturnValue(saveSubject);
      vi.spyOn(comp, 'previousState');
      activatedRoute.data = of({ place });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.next(place);
      saveSubject.complete();

      // THEN
      expect(placeFormService.getPlace).toHaveBeenCalled();
      expect(comp.previousState).toHaveBeenCalled();
      expect(placeService.update).toHaveBeenCalledWith(expect.objectContaining(place));
      expect(comp.isSaving()).toEqual(false);
    });

    it('should call create service on save for new entity', () => {
      // GIVEN
      const saveSubject = new Subject<IPlace>();
      const place = { id: 20746 };
      vi.spyOn(placeFormService, 'getPlace').mockReturnValue({ id: null });
      vi.spyOn(placeService, 'create').mockReturnValue(saveSubject);
      vi.spyOn(comp, 'previousState');
      activatedRoute.data = of({ place: null });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.next(place);
      saveSubject.complete();

      // THEN
      expect(placeFormService.getPlace).toHaveBeenCalled();
      expect(placeService.create).toHaveBeenCalled();
      expect(comp.isSaving()).toEqual(false);
      expect(comp.previousState).toHaveBeenCalled();
    });

    it('should set isSaving to false on error', () => {
      // GIVEN
      const saveSubject = new Subject<IPlace>();
      const place = { id: 20746 };
      vi.spyOn(placeService, 'update').mockReturnValue(saveSubject);
      vi.spyOn(comp, 'previousState');
      activatedRoute.data = of({ place });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.error('This is an error!');

      // THEN
      expect(placeService.update).toHaveBeenCalled();
      expect(comp.isSaving()).toEqual(false);
      expect(comp.previousState).not.toHaveBeenCalled();
    });
  });
});
