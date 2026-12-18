import { beforeEach, describe, expect, it, vi } from 'vitest';
import { HttpResponse } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';

import { Subject, from, of } from 'rxjs';

import { IFilm } from 'app/entities/film/film.model';
import { FilmService } from 'app/entities/film/service/film.service';
import { ISeance } from '../seance.model';
import { SeanceService } from '../service/seance.service';

import { SeanceFormService } from './seance-form.service';
import { SeanceUpdate } from './seance-update';

describe('Seance Management Update Component', () => {
  let comp: SeanceUpdate;
  let fixture: ComponentFixture<SeanceUpdate>;
  let activatedRoute: ActivatedRoute;
  let seanceFormService: SeanceFormService;
  let seanceService: SeanceService;
  let filmService: FilmService;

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

    fixture = TestBed.createComponent(SeanceUpdate);
    activatedRoute = TestBed.inject(ActivatedRoute);
    seanceFormService = TestBed.inject(SeanceFormService);
    seanceService = TestBed.inject(SeanceService);
    filmService = TestBed.inject(FilmService);

    comp = fixture.componentInstance;
  });

  describe('ngOnInit', () => {
    it('should call Film query and add missing value', () => {
      const seance: ISeance = { id: 2951 };
      const film: IFilm = { id: 10263 };
      seance.film = film;

      const filmCollection: IFilm[] = [{ id: 10263 }];
      vi.spyOn(filmService, 'query').mockReturnValue(of(new HttpResponse({ body: filmCollection })));
      const additionalFilms = [film];
      const expectedCollection: IFilm[] = [...additionalFilms, ...filmCollection];
      vi.spyOn(filmService, 'addFilmToCollectionIfMissing').mockReturnValue(expectedCollection);

      activatedRoute.data = of({ seance });
      comp.ngOnInit();

      expect(filmService.query).toHaveBeenCalled();
      expect(filmService.addFilmToCollectionIfMissing).toHaveBeenCalledWith(
        filmCollection,
        ...additionalFilms.map(i => expect.objectContaining(i) as typeof i),
      );
      expect(comp.filmsSharedCollection()).toEqual(expectedCollection);
    });

    it('should update editForm', () => {
      const seance: ISeance = { id: 2951 };
      const film: IFilm = { id: 10263 };
      seance.film = film;

      activatedRoute.data = of({ seance });
      comp.ngOnInit();

      expect(comp.filmsSharedCollection()).toContainEqual(film);
      expect(comp.seance).toEqual(seance);
    });
  });

  describe('save', () => {
    it('should call update service on save for existing entity', () => {
      // GIVEN
      const saveSubject = new Subject<ISeance>();
      const seance = { id: 2177 };
      vi.spyOn(seanceFormService, 'getSeance').mockReturnValue(seance);
      vi.spyOn(seanceService, 'update').mockReturnValue(saveSubject);
      vi.spyOn(comp, 'previousState');
      activatedRoute.data = of({ seance });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.next(seance);
      saveSubject.complete();

      // THEN
      expect(seanceFormService.getSeance).toHaveBeenCalled();
      expect(comp.previousState).toHaveBeenCalled();
      expect(seanceService.update).toHaveBeenCalledWith(expect.objectContaining(seance));
      expect(comp.isSaving()).toEqual(false);
    });

    it('should call create service on save for new entity', () => {
      // GIVEN
      const saveSubject = new Subject<ISeance>();
      const seance = { id: 2177 };
      vi.spyOn(seanceFormService, 'getSeance').mockReturnValue({ id: null });
      vi.spyOn(seanceService, 'create').mockReturnValue(saveSubject);
      vi.spyOn(comp, 'previousState');
      activatedRoute.data = of({ seance: null });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.next(seance);
      saveSubject.complete();

      // THEN
      expect(seanceFormService.getSeance).toHaveBeenCalled();
      expect(seanceService.create).toHaveBeenCalled();
      expect(comp.isSaving()).toEqual(false);
      expect(comp.previousState).toHaveBeenCalled();
    });

    it('should set isSaving to false on error', () => {
      // GIVEN
      const saveSubject = new Subject<ISeance>();
      const seance = { id: 2177 };
      vi.spyOn(seanceService, 'update').mockReturnValue(saveSubject);
      vi.spyOn(comp, 'previousState');
      activatedRoute.data = of({ seance });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.error('This is an error!');

      // THEN
      expect(seanceService.update).toHaveBeenCalled();
      expect(comp.isSaving()).toEqual(false);
      expect(comp.previousState).not.toHaveBeenCalled();
    });
  });

  describe('Compare relationships', () => {
    describe('compareFilm', () => {
      it('should forward to filmService', () => {
        const entity = { id: 10263 };
        const entity2 = { id: 16736 };
        vi.spyOn(filmService, 'compareFilm');
        comp.compareFilm(entity, entity2);
        expect(filmService.compareFilm).toHaveBeenCalledWith(entity, entity2);
      });
    });
  });
});
