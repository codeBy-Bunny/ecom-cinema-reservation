import { beforeEach, describe, expect, it, vi } from 'vitest';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';

import { Subject, from, of } from 'rxjs';

import { IFilm } from '../film.model';
import { FilmService } from '../service/film.service';

import { FilmFormService } from './film-form.service';
import { FilmUpdate } from './film-update';

describe('Film Management Update Component', () => {
  let comp: FilmUpdate;
  let fixture: ComponentFixture<FilmUpdate>;
  let activatedRoute: ActivatedRoute;
  let filmFormService: FilmFormService;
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

    fixture = TestBed.createComponent(FilmUpdate);
    activatedRoute = TestBed.inject(ActivatedRoute);
    filmFormService = TestBed.inject(FilmFormService);
    filmService = TestBed.inject(FilmService);

    comp = fixture.componentInstance;
  });

  describe('ngOnInit', () => {
    it('should update editForm', () => {
      const film: IFilm = { id: 16736 };

      activatedRoute.data = of({ film });
      comp.ngOnInit();

      expect(comp.film).toEqual(film);
    });
  });

  describe('save', () => {
    it('should call update service on save for existing entity', () => {
      // GIVEN
      const saveSubject = new Subject<IFilm>();
      const film = { id: 10263 };
      vi.spyOn(filmFormService, 'getFilm').mockReturnValue(film);
      vi.spyOn(filmService, 'update').mockReturnValue(saveSubject);
      vi.spyOn(comp, 'previousState');
      activatedRoute.data = of({ film });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.next(film);
      saveSubject.complete();

      // THEN
      expect(filmFormService.getFilm).toHaveBeenCalled();
      expect(comp.previousState).toHaveBeenCalled();
      expect(filmService.update).toHaveBeenCalledWith(expect.objectContaining(film));
      expect(comp.isSaving()).toEqual(false);
    });

    it('should call create service on save for new entity', () => {
      // GIVEN
      const saveSubject = new Subject<IFilm>();
      const film = { id: 10263 };
      vi.spyOn(filmFormService, 'getFilm').mockReturnValue({ id: null });
      vi.spyOn(filmService, 'create').mockReturnValue(saveSubject);
      vi.spyOn(comp, 'previousState');
      activatedRoute.data = of({ film: null });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.next(film);
      saveSubject.complete();

      // THEN
      expect(filmFormService.getFilm).toHaveBeenCalled();
      expect(filmService.create).toHaveBeenCalled();
      expect(comp.isSaving()).toEqual(false);
      expect(comp.previousState).toHaveBeenCalled();
    });

    it('should set isSaving to false on error', () => {
      // GIVEN
      const saveSubject = new Subject<IFilm>();
      const film = { id: 10263 };
      vi.spyOn(filmService, 'update').mockReturnValue(saveSubject);
      vi.spyOn(comp, 'previousState');
      activatedRoute.data = of({ film });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.error('This is an error!');

      // THEN
      expect(filmService.update).toHaveBeenCalled();
      expect(comp.isSaving()).toEqual(false);
      expect(comp.previousState).not.toHaveBeenCalled();
    });
  });
});
