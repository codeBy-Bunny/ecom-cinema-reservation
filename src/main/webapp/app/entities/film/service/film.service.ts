import { HttpClient, HttpResponse, httpResource } from '@angular/common/http';
import { Service, computed, inject, signal } from '@angular/core';

import dayjs from 'dayjs/esm';
import { Observable, asapScheduler, catchError, map, scheduled } from 'rxjs';

import { DATE_FORMAT, serverApiUrl } from 'app/config';
import { Search, createRequestOption } from 'app/core/request';
import { IFilm, NewFilm } from '../film.model';

export type PartialUpdateFilm = Partial<IFilm> & Pick<IFilm, 'id'>;

type RestOf<T extends IFilm | NewFilm> = Omit<T, 'dateSortie'> & {
  dateSortie?: string | null;
};

export type RestFilm = RestOf<IFilm>;

export type NewRestFilm = RestOf<NewFilm>;

export type PartialUpdateRestFilm = RestOf<PartialUpdateFilm>;

export interface FilmFilters {
  titre: string;
  genre: string;
}
@Service()
export class FilmsService {
  readonly filmsParams = signal<Record<string, string | number | boolean | readonly (string | number | boolean)[]> | undefined>(undefined);
  readonly filmsResource = httpResource<RestFilm[]>(() => {
    const params = this.filmsParams();
    if (!params) {
      return undefined;
    }
    return { url: params.query ? this.resourceSearchUrl : this.resourceUrl, params };
  });
  /**
   * This signal holds the list of film that have been fetched. It is updated when the filmsResource emits a new value.
   * In case of error while fetching the films, the signal is set to an empty array.
   */
  readonly films = computed(() =>
    (this.filmsResource.hasValue() ? this.filmsResource.value() : []).map(item => this.convertValueFromServer(item)),
  );
  protected readonly resourceUrl = `${serverApiUrl}api/film`;
  protected readonly resourceSearchUrl = `${serverApiUrl}api/film/_search`;
  protected readonly searchByTitreUrl = `${this.resourceUrl}/_search/titre`;
  protected readonly searchFiltersUrl = `${this.resourceUrl}/_search/filters`;

  protected readonly resourceSearchByTitreUrl = `${serverApiUrl}api/film/_search/titre`; // To Remove

  protected convertValueFromServer(restFilm: RestFilm): IFilm {
    return {
      ...restFilm,
      dateSortie: restFilm.dateSortie ? dayjs(restFilm.dateSortie) : undefined,
    };
  }
}

@Service()
export class FilmService extends FilmsService {
  protected readonly http = inject(HttpClient);

  create(film: NewFilm): Observable<IFilm> {
    const copy = this.convertValueFromClient(film);
    return this.http.post<RestFilm>(this.resourceUrl, copy).pipe(map(res => this.convertResponseFromServer(res)));
  }

  update(film: IFilm): Observable<IFilm> {
    const copy = this.convertValueFromClient(film);
    return this.http
      .put<RestFilm>(`${this.resourceUrl}/${encodeURIComponent(this.getFilmIdentifier(film))}`, copy)
      .pipe(map(res => this.convertResponseFromServer(res)));
  }

  partialUpdate(film: PartialUpdateFilm): Observable<IFilm> {
    const copy = this.convertValueFromClient(film);
    return this.http
      .patch<RestFilm>(`${this.resourceUrl}/${encodeURIComponent(this.getFilmIdentifier(film))}`, copy)
      .pipe(map(res => this.convertResponseFromServer(res)));
  }

  find(id: number): Observable<IFilm> {
    return this.http.get<RestFilm>(`${this.resourceUrl}/${encodeURIComponent(id)}`).pipe(map(res => this.convertResponseFromServer(res)));
  }

  query(req?: any): Observable<HttpResponse<IFilm[]>> {
    const options = createRequestOption(req);
    return this.http
      .get<RestFilm[]>(this.resourceUrl, { params: options, observe: 'response' })
      .pipe(map(res => res.clone({ body: this.convertResponseArrayFromServer(res.body!) })));
  }

  delete(id: number): Observable<undefined> {
    return this.http.delete<undefined>(`${this.resourceUrl}/${encodeURIComponent(id)}`);
  }

  search(req: Search): Observable<IFilm[]> {
    const options = createRequestOption(req);
    return this.http.get<RestFilm[]>(this.resourceSearchUrl, { params: options }).pipe(
      map(res => this.convertResponseArrayFromServer(res)),
      catchError(() => scheduled([], asapScheduler)),
    );
  }

  getFilmIdentifier(film: Pick<IFilm, 'id'>): number {
    return film.id;
  }

  compareFilm(o1: Pick<IFilm, 'id'> | null, o2: Pick<IFilm, 'id'> | null): boolean {
    return o1 && o2 ? this.getFilmIdentifier(o1) === this.getFilmIdentifier(o2) : o1 === o2;
  }

  addFilmToCollectionIfMissing<Type extends Pick<IFilm, 'id'>>(
    filmCollection: Type[],
    ...filmsToCheck: (Type | null | undefined)[]
  ): Type[] {
    const films: Type[] = filmsToCheck.filter(filmItem => filmItem !== null && filmItem !== undefined);
    if (films.length > 0) {
      const filmCollectionIdentifiers = filmCollection.map(filmItem => this.getFilmIdentifier(filmItem));
      const filmsToAdd = films.filter(filmItem => {
        const filmIdentifier = this.getFilmIdentifier(filmItem);
        if (filmCollectionIdentifiers.includes(filmIdentifier)) {
          return false;
        }
        filmCollectionIdentifiers.push(filmIdentifier);
        return true;
      });
      return [...filmsToAdd, ...filmCollection];
    }
    return filmCollection;
  }

  protected convertValueFromClient<T extends IFilm | NewFilm | PartialUpdateFilm>(film: T): RestOf<T> {
    return {
      ...film,
      dateSortie: film.dateSortie?.format(DATE_FORMAT) ?? null,
    };
  }

  protected convertResponseFromServer(res: RestFilm): IFilm {
    return this.convertValueFromServer(res);
  }

  protected convertResponseArrayFromServer(res: RestFilm[]): IFilm[] {
    return res.map(item => this.convertValueFromServer(item));
  }

  /** Tous les films, ou ceux dont le titre correspond (Elasticsearch) si `titre` n'est pas vide. */
  filmsByTitreResource(titre: () => string) {
    // To Remove
    return httpResource<IFilm[]>(
      () => {
        const t = titre().trim();
        return t ? `${this.searchByTitreUrl}/${encodeURIComponent(t)}` : this.resourceUrl;
      },
      { parse: raw => this.convertResponseArrayFromServer(raw as RestFilm[]) },
    );
  }

  filteredFilmsResource(filters: () => FilmFilters) {
    return httpResource<IFilm[]>(
      () => {
        const { titre, genre } = filters();
        if (!titre && !genre) {
          return { url: this.resourceUrl };
        }

        const params: Record<string, string> = {};
        if (titre) {
          params['titre'] = titre;
        }
        if (genre) {
          params['genre'] = genre;
        }
        return { url: this.searchFiltersUrl, params };
      },
      { parse: raw => this.convertResponseArrayFromServer(raw as RestFilm[]) },
    );
  }

  /** Un film par son id. */
  filmResource(id: () => number) {
    return httpResource<IFilm>(() => `${this.resourceUrl}/${encodeURIComponent(id())}`, {
      parse: raw => this.convertResponseFromServer(raw as RestFilm),
    });
  }
}
