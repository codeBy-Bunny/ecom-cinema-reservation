import { HttpClient, HttpResponse, httpResource } from '@angular/common/http';
import { Service, computed, inject, signal } from '@angular/core';

import { Observable, asapScheduler, catchError, scheduled } from 'rxjs';

import { serverApiUrl } from 'app/config';
import { Search, createRequestOption } from 'app/core/request';
import { IMedia, NewMedia } from '../media.model';

export type PartialUpdateMedia = Partial<IMedia> & Pick<IMedia, 'id'>;

@Service()
export class MediasService {
  readonly mediasParams = signal<Record<string, string | number | boolean | readonly (string | number | boolean)[]> | undefined>(undefined);
  readonly mediasResource = httpResource<IMedia[]>(() => {
    const params = this.mediasParams();
    if (!params) {
      return undefined;
    }
    return { url: params.query ? this.resourceSearchUrl : this.resourceUrl, params };
  });
  /**
   * This signal holds the list of media that have been fetched. It is updated when the mediasResource emits a new value.
   * In case of error while fetching the medias, the signal is set to an empty array.
   */
  readonly medias = computed(() => (this.mediasResource.hasValue() ? this.mediasResource.value() : []));
  protected readonly resourceUrl = `${serverApiUrl}api/media`;
  protected readonly resourceSearchUrl = `${serverApiUrl}api/media/_search`;
}

@Service()
export class MediaService extends MediasService {
  protected readonly http = inject(HttpClient);

  uploadImage(file: File): Observable<{ url: string }> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<{ url: string }>(`${this.resourceUrl}/upload-image`, formData);
  }

  create(media: NewMedia): Observable<IMedia> {
    return this.http.post<IMedia>(this.resourceUrl, media);
  }

  update(media: IMedia): Observable<IMedia> {
    return this.http.put<IMedia>(`${this.resourceUrl}/${encodeURIComponent(this.getMediaIdentifier(media))}`, media);
  }

  partialUpdate(media: PartialUpdateMedia): Observable<IMedia> {
    return this.http.patch<IMedia>(`${this.resourceUrl}/${encodeURIComponent(this.getMediaIdentifier(media))}`, media);
  }

  find(id: number): Observable<IMedia> {
    return this.http.get<IMedia>(`${this.resourceUrl}/${encodeURIComponent(id)}`);
  }

  query(req?: any): Observable<HttpResponse<IMedia[]>> {
    const options = createRequestOption(req);
    return this.http.get<IMedia[]>(this.resourceUrl, { params: options, observe: 'response' });
  }

  delete(id: number): Observable<undefined> {
    return this.http.delete<undefined>(`${this.resourceUrl}/${encodeURIComponent(id)}`);
  }

  search(req: Search): Observable<IMedia[]> {
    const options = createRequestOption(req);
    return this.http.get<IMedia[]>(this.resourceSearchUrl, { params: options }).pipe(catchError(() => scheduled([], asapScheduler)));
  }

  getMediaIdentifier(media: Pick<IMedia, 'id'>): number {
    return media.id;
  }

  compareMedia(o1: Pick<IMedia, 'id'> | null, o2: Pick<IMedia, 'id'> | null): boolean {
    return o1 && o2 ? this.getMediaIdentifier(o1) === this.getMediaIdentifier(o2) : o1 === o2;
  }

  addMediaToCollectionIfMissing<Type extends Pick<IMedia, 'id'>>(
    mediaCollection: Type[],
    ...mediasToCheck: (Type | null | undefined)[]
  ): Type[] {
    const medias: Type[] = mediasToCheck.filter(mediaItem => mediaItem !== null && mediaItem !== undefined);
    if (medias.length > 0) {
      const mediaCollectionIdentifiers = mediaCollection.map(mediaItem => this.getMediaIdentifier(mediaItem));
      const mediasToAdd = medias.filter(mediaItem => {
        const mediaIdentifier = this.getMediaIdentifier(mediaItem);
        if (mediaCollectionIdentifiers.includes(mediaIdentifier)) {
          return false;
        }
        mediaCollectionIdentifiers.push(mediaIdentifier);
        return true;
      });
      return [...mediasToAdd, ...mediaCollection];
    }
    return mediaCollection;
  }
}
