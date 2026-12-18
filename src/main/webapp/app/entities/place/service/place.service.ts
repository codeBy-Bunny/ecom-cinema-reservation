import { HttpClient, HttpResponse, httpResource } from '@angular/common/http';
import { Service, computed, inject, signal } from '@angular/core';

import { Observable, asapScheduler, catchError, scheduled } from 'rxjs';

import { serverApiUrl } from 'app/config';
import { Search, createRequestOption } from 'app/core/request';
import { IPlace, NewPlace } from '../place.model';

export type PartialUpdatePlace = Partial<IPlace> & Pick<IPlace, 'id'>;

@Service()
export class PlacesService {
  readonly placesParams = signal<Record<string, string | number | boolean | readonly (string | number | boolean)[]> | undefined>(undefined);
  readonly placesResource = httpResource<IPlace[]>(() => {
    const params = this.placesParams();
    if (!params) {
      return undefined;
    }
    return { url: params.query ? this.resourceSearchUrl : this.resourceUrl, params };
  });
  /**
   * This signal holds the list of place that have been fetched. It is updated when the placesResource emits a new value.
   * In case of error while fetching the places, the signal is set to an empty array.
   */
  readonly places = computed(() => (this.placesResource.hasValue() ? this.placesResource.value() : []));
  protected readonly resourceUrl = `${serverApiUrl}api/places`;
  protected readonly resourceSearchUrl = `${serverApiUrl}api/places/_search`;
}

@Service()
export class PlaceService extends PlacesService {
  protected readonly http = inject(HttpClient);

  create(place: NewPlace): Observable<IPlace> {
    return this.http.post<IPlace>(this.resourceUrl, place);
  }

  update(place: IPlace): Observable<IPlace> {
    return this.http.put<IPlace>(`${this.resourceUrl}/${encodeURIComponent(this.getPlaceIdentifier(place))}`, place);
  }

  partialUpdate(place: PartialUpdatePlace): Observable<IPlace> {
    return this.http.patch<IPlace>(`${this.resourceUrl}/${encodeURIComponent(this.getPlaceIdentifier(place))}`, place);
  }

  find(id: number): Observable<IPlace> {
    return this.http.get<IPlace>(`${this.resourceUrl}/${encodeURIComponent(id)}`);
  }

  query(req?: any): Observable<HttpResponse<IPlace[]>> {
    const options = createRequestOption(req);
    return this.http.get<IPlace[]>(this.resourceUrl, { params: options, observe: 'response' });
  }

  delete(id: number): Observable<undefined> {
    return this.http.delete<undefined>(`${this.resourceUrl}/${encodeURIComponent(id)}`);
  }

  search(req: Search): Observable<IPlace[]> {
    const options = createRequestOption(req);
    return this.http.get<IPlace[]>(this.resourceSearchUrl, { params: options }).pipe(catchError(() => scheduled([], asapScheduler)));
  }

  getPlaceIdentifier(place: Pick<IPlace, 'id'>): number {
    return place.id;
  }

  comparePlace(o1: Pick<IPlace, 'id'> | null, o2: Pick<IPlace, 'id'> | null): boolean {
    return o1 && o2 ? this.getPlaceIdentifier(o1) === this.getPlaceIdentifier(o2) : o1 === o2;
  }

  addPlaceToCollectionIfMissing<Type extends Pick<IPlace, 'id'>>(
    placeCollection: Type[],
    ...placesToCheck: (Type | null | undefined)[]
  ): Type[] {
    const places: Type[] = placesToCheck.filter(placeItem => placeItem !== null && placeItem !== undefined);
    if (places.length > 0) {
      const placeCollectionIdentifiers = placeCollection.map(placeItem => this.getPlaceIdentifier(placeItem));
      const placesToAdd = places.filter(placeItem => {
        const placeIdentifier = this.getPlaceIdentifier(placeItem);
        if (placeCollectionIdentifiers.includes(placeIdentifier)) {
          return false;
        }
        placeCollectionIdentifiers.push(placeIdentifier);
        return true;
      });
      return [...placesToAdd, ...placeCollection];
    }
    return placeCollection;
  }
}
