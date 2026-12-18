import { HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, Router } from '@angular/router';

import { EMPTY, Observable, catchError, of } from 'rxjs';

import { IMedia } from '../media.model';
import { MediaService } from '../service/media.service';

const mediaResolve = (route: ActivatedRouteSnapshot): Observable<null | IMedia> => {
  const { id } = route.params;
  if (id) {
    const router = inject(Router);
    const service = inject(MediaService);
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

export default mediaResolve;
