import { HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, Router } from '@angular/router';

import { EMPTY, Observable, catchError, of } from 'rxjs';

import { IPlace } from '../place.model';
import { PlaceService } from '../service/place.service';

const placeResolve = (route: ActivatedRouteSnapshot): Observable<null | IPlace> => {
  const { id } = route.params;
  if (id) {
    const router = inject(Router);
    const service = inject(PlaceService);
    return service.find(id).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 404) {
          router.navigate(['404']);
        } else {
          router.navigate(['error']);
        }
        return EMPTY;
      }),
    );
  }

  return of(null);
};

export default placeResolve;
