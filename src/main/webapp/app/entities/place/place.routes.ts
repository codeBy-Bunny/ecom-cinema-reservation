import { Routes } from '@angular/router';

import { ASC } from 'app/config';
import { userRouteAccessService } from 'app/core/auth';

import PlaceResolve from './route/place-routing-resolve.service';

const placeRoute: Routes = [
  {
    path: '',
    loadComponent: () => import('./list/place').then(m => m.Place),
    data: {
      defaultSort: `id,${ASC}`,
    },
    canActivate: [userRouteAccessService],
  },
  {
    path: ':id/view',
    loadComponent: () => import('./detail/place-detail').then(m => m.PlaceDetail),
    resolve: {
      place: PlaceResolve,
    },
    canActivate: [userRouteAccessService],
  },
  {
    path: 'new',
    loadComponent: () => import('./update/place-update').then(m => m.PlaceUpdate),
    resolve: {
      place: PlaceResolve,
    },
    canActivate: [userRouteAccessService],
  },
  {
    path: ':id/edit',
    loadComponent: () => import('./update/place-update').then(m => m.PlaceUpdate),
    resolve: {
      place: PlaceResolve,
    },
    canActivate: [userRouteAccessService],
  },
];

export default placeRoute;
