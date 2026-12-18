import { beforeEach, describe, expect, it, vi } from 'vitest';
import { HttpResponse } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';

import { Subject, from, of } from 'rxjs';

import { IFilm } from 'app/entities/film/film.model';
import { FilmService } from 'app/entities/film/service/film.service';
import { IMedia } from '../media.model';
import { MediaService } from '../service/media.service';

import { MediaFormService } from './media-form.service';
import { MediaUpdate } from './media-update';

describe('Media Management Update Component', () => {
  let comp: MediaUpdate;
  let fixture: ComponentFixture<MediaUpdate>;
  let activatedRoute: ActivatedRoute;
  let mediaFormService: MediaFormService;
  let mediaService: MediaService;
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

    fixture = TestBed.createComponent(MediaUpdate);
    activatedRoute = TestBed.inject(ActivatedRoute);
    mediaFormService = TestBed.inject(MediaFormService);
    mediaService = TestBed.inject(MediaService);
    filmService = TestBed.inject(FilmService);

    comp = fixture.componentInstance;
  });

  describe('ngOnInit', () => {
    it('should call Film query and add missing value', () => {
      const media: IMedia = { id: 26043 };
      const film: IFilm = { id: 10263 };
      media.film = film;

      const filmCollection: IFilm[] = [{ id: 10263 }];
      vi.spyOn(filmService, 'query').mockReturnValue(of(new HttpResponse({ body: filmCollection })));
      const additionalFilms = [film];
      const expectedCollection: IFilm[] = [...additionalFilms, ...filmCollection];
      vi.spyOn(filmService, 'addFilmToCollectionIfMissing').mockReturnValue(expectedCollection);

      activatedRoute.data = of({ media });
      comp.ngOnInit();

      expect(filmService.query).toHaveBeenCalled();
      expect(filmService.addFilmToCollectionIfMissing).toHaveBeenCalledWith(
        filmCollection,
        ...additionalFilms.map(i => expect.objectContaining(i) as typeof i),
      );
      expect(comp.filmsSharedCollection()).toEqual(expectedCollection);
    });

    it('should update editForm', () => {
      const media: IMedia = { id: 26043 };
      const film: IFilm = { id: 10263 };
      media.film = film;

      activatedRoute.data = of({ media });
      comp.ngOnInit();

      expect(comp.filmsSharedCollection()).toContainEqual(film);
      expect(comp.media).toEqual(media);
    });
  });

  describe('save', () => {
    it('should call update service on save for existing entity', () => {
      // GIVEN
      const saveSubject = new Subject<IMedia>();
      const media = { id: 179 };
      vi.spyOn(mediaFormService, 'getMedia').mockReturnValue(media);
      vi.spyOn(mediaService, 'update').mockReturnValue(saveSubject);
      vi.spyOn(comp, 'previousState');
      activatedRoute.data = of({ media });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.next(media);
      saveSubject.complete();

      // THEN
      expect(mediaFormService.getMedia).toHaveBeenCalled();
      expect(comp.previousState).toHaveBeenCalled();
      expect(mediaService.update).toHaveBeenCalledWith(expect.objectContaining(media));
      expect(comp.isSaving()).toEqual(false);
    });

    it('should call create service on save for new entity', () => {
      // GIVEN
      const saveSubject = new Subject<IMedia>();
      const media = { id: 179 };
      vi.spyOn(mediaFormService, 'getMedia').mockReturnValue({ id: null });
      vi.spyOn(mediaService, 'create').mockReturnValue(saveSubject);
      vi.spyOn(comp, 'previousState');
      activatedRoute.data = of({ media: null });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.next(media);
      saveSubject.complete();

      // THEN
      expect(mediaFormService.getMedia).toHaveBeenCalled();
      expect(mediaService.create).toHaveBeenCalled();
      expect(comp.isSaving()).toEqual(false);
      expect(comp.previousState).toHaveBeenCalled();
    });

    it('should set isSaving to false on error', () => {
      // GIVEN
      const saveSubject = new Subject<IMedia>();
      const media = { id: 179 };
      vi.spyOn(mediaService, 'update').mockReturnValue(saveSubject);
      vi.spyOn(comp, 'previousState');
      activatedRoute.data = of({ media });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.error('This is an error!');

      // THEN
      expect(mediaService.update).toHaveBeenCalled();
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
