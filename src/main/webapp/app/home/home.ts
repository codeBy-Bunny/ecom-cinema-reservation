import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs';

import { IFilm } from 'app/entities/film/film.model';
import { FilmService } from 'app/entities/film/service/film.service';
import { MediasService } from 'app/entities/media/service/media.service';

import { FilmCard } from '../components/film-card/film-card';

@Component({
  selector: 'jhi-home',
  templateUrl: './home.html',
  imports: [FilmCard],
})
export default class Home {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly filmService = inject(FilmService);
  private readonly mediasService = inject(MediasService);

  // Le terme recherché vient de l'URL (?search=...), alimentée par la navbar
  readonly search = toSignal(this.route.queryParamMap.pipe(map(params => (params.get('search') ?? '').trim())), {
    initialValue: (this.route.snapshot.queryParamMap.get('search') ?? '').trim(),
  });

  readonly genre = toSignal(this.route.queryParamMap.pipe(map(params => params.get('genre') ?? '')), {
    initialValue: this.route.snapshot.queryParamMap.get('genre') ?? '',
  });
  readonly genreText = computed(() => this.genre());
  readonly hasFilters = computed(() => !!this.search() || !!this.genre());

  // httpResource : se relance à chaque changement de `search`
  // Sans recherche -> tous les films ; sinon -> requête Elasticsearch
  // readonly filmsResource = this.filmService.filmsByTitreResource(this.search);
  readonly filmsResource = this.filmService.filteredFilmsResource(() => ({ titre: this.search(), genre: this.genre() }));

  readonly films = computed<IFilm[]>(() => (this.filmsResource.hasValue() ? this.filmsResource.value() : []));
  readonly isLoading = this.filmsResource.isLoading;
  readonly hasError = computed(() => this.filmsResource.error() !== undefined);

  // Map film ID -> URL de l'affiche principale
  readonly posterByFilmId = computed(() => {
    const posters = new Map<number, string>();
    for (const media of this.mediasService.medias()) {
      if (media.type === 'IMAGE' && media.principal === true && media.film?.id != null && media.url) {
        posters.set(media.film.id, media.url);
      }
    }
    return posters;
  });

  constructor() {
    this.mediasService.mediasParams.set({ eagerload: true });
  }

  trackId = (film: IFilm): number => film.id;

  getFilmImage(film: IFilm): string | null {
    return this.posterByFilmId().get(film.id) ?? null;
  }

  openDetails(film: IFilm): void {
    void this.router.navigate(['/seances', film.id]);
  }

  clearSearch(): void {
    void this.router.navigate(['/']);
  }
}
