import { HttpClient, HttpResponse, httpResource } from '@angular/common/http';
import { Service, computed, inject, signal } from '@angular/core';

import dayjs from 'dayjs/esm';
import { Observable, asapScheduler, catchError, map, scheduled } from 'rxjs';

import { DATE_FORMAT, serverApiUrl } from 'app/config';
import { Search, createRequestOption } from 'app/core/request';
import { ISeance, NewSeance } from '../seance.model';

export type PartialUpdateSeance = Partial<ISeance> & Pick<ISeance, 'id'>;

type RestOf<T extends ISeance | NewSeance> = Omit<T, 'date'> & {
  date?: string | null;
};

export type RestSeance = RestOf<ISeance>;

export type NewRestSeance = RestOf<NewSeance>;

export type PartialUpdateRestSeance = RestOf<PartialUpdateSeance>;

@Service()
export class SeancesService {
  readonly seancesParams = signal<Record<string, string | number | boolean | readonly (string | number | boolean)[]> | undefined>(
    undefined,
  );
  readonly seancesResource = httpResource<RestSeance[]>(() => {
    const params = this.seancesParams();
    if (!params) {
      return undefined;
    }
    const { scheduledOnly, ...requestParams } = params;
    const url = scheduledOnly ? this.scheduledResourceUrl : params.query ? this.resourceSearchUrl : this.resourceUrl;
    return { url, params: requestParams };
  });
  /**
   * This signal holds the list of seance that have been fetched. It is updated when the seancesResource emits a new value.
   * In case of error while fetching the seances, the signal is set to an empty array.
   */
  readonly seances = computed(() =>
    (this.seancesResource.hasValue() ? this.seancesResource.value() : []).map(item => this.convertValueFromServer(item)),
  );
  protected readonly resourceUrl = `${serverApiUrl}api/seances`;
  protected readonly scheduledResourceUrl = `${serverApiUrl}api/seances/scheduled`;
  protected readonly resourceSearchUrl = `${serverApiUrl}api/seances/_search`;

  protected convertValueFromServer(restSeance: RestSeance): ISeance {
    return {
      ...restSeance,
      date: restSeance.date ? dayjs(restSeance.date) : undefined,
    };
  }
}

@Service()
export class SeanceService extends SeancesService {
  protected readonly http = inject(HttpClient);

  create(seance: NewSeance): Observable<ISeance> {
    const copy = this.convertValueFromClient(seance);
    return this.http.post<RestSeance>(this.resourceUrl, copy).pipe(map(res => this.convertResponseFromServer(res)));
  }

  update(seance: ISeance): Observable<ISeance> {
    const copy = this.convertValueFromClient(seance);
    return this.http
      .put<RestSeance>(`${this.resourceUrl}/${encodeURIComponent(this.getSeanceIdentifier(seance))}`, copy)
      .pipe(map(res => this.convertResponseFromServer(res)));
  }

  partialUpdate(seance: PartialUpdateSeance): Observable<ISeance> {
    const copy = this.convertValueFromClient(seance);
    return this.http
      .patch<RestSeance>(`${this.resourceUrl}/${encodeURIComponent(this.getSeanceIdentifier(seance))}`, copy)
      .pipe(map(res => this.convertResponseFromServer(res)));
  }

  find(id: number): Observable<ISeance> {
    return this.http.get<RestSeance>(`${this.resourceUrl}/${encodeURIComponent(id)}`).pipe(map(res => this.convertResponseFromServer(res)));
  }

  query(req?: any): Observable<HttpResponse<ISeance[]>> {
    const options = createRequestOption(req);
    return this.http
      .get<RestSeance[]>(this.resourceUrl, { params: options, observe: 'response' })
      .pipe(map(res => res.clone({ body: this.convertResponseArrayFromServer(res.body!) })));
  }

  delete(id: number): Observable<undefined> {
    return this.http.delete<undefined>(`${this.resourceUrl}/${encodeURIComponent(id)}`);
  }

  search(req: Search): Observable<ISeance[]> {
    const options = createRequestOption(req);
    return this.http.get<RestSeance[]>(this.resourceSearchUrl, { params: options }).pipe(
      map(res => this.convertResponseArrayFromServer(res)),
      catchError(() => scheduled([], asapScheduler)),
    );
  }

  getSeanceIdentifier(seance: Pick<ISeance, 'id'>): number {
    return seance.id;
  }

  compareSeance(o1: Pick<ISeance, 'id'> | null, o2: Pick<ISeance, 'id'> | null): boolean {
    return o1 && o2 ? this.getSeanceIdentifier(o1) === this.getSeanceIdentifier(o2) : o1 === o2;
  }

  addSeanceToCollectionIfMissing<Type extends Pick<ISeance, 'id'>>(
    seanceCollection: Type[],
    ...seancesToCheck: (Type | null | undefined)[]
  ): Type[] {
    const seances: Type[] = seancesToCheck.filter(seanceItem => seanceItem !== null && seanceItem !== undefined);
    if (seances.length > 0) {
      const seanceCollectionIdentifiers = seanceCollection.map(seanceItem => this.getSeanceIdentifier(seanceItem));
      const seancesToAdd = seances.filter(seanceItem => {
        const seanceIdentifier = this.getSeanceIdentifier(seanceItem);
        if (seanceCollectionIdentifiers.includes(seanceIdentifier)) {
          return false;
        }
        seanceCollectionIdentifiers.push(seanceIdentifier);
        return true;
      });
      return [...seancesToAdd, ...seanceCollection];
    }
    return seanceCollection;
  }

  protected convertValueFromClient<T extends ISeance | NewSeance | PartialUpdateSeance>(seance: T): RestOf<T> {
    return {
      ...seance,
      date: seance.date?.format(DATE_FORMAT) ?? null,
    };
  }

  protected convertResponseFromServer(res: RestSeance): ISeance {
    return this.convertValueFromServer(res);
  }

  protected convertResponseArrayFromServer(res: RestSeance[]): ISeance[] {
    return res.map(item => this.convertValueFromServer(item));
  }

  /** Séances programmées d'un film. */
  seancesByFilmResource(filmId: () => number) {
    return httpResource<ISeance[]>(() => `${this.resourceUrl}/film/${encodeURIComponent(filmId())}`, {
      parse: raw => this.convertResponseArrayFromServer(raw as RestSeance[]),
    });
  }

  upcomingSeancesResource() {
    return httpResource<ISeance[]>(() => `${this.resourceUrl}/upcoming`, {
      parse: raw => this.convertResponseArrayFromServer(raw as RestSeance[]),
    });
  }
}
