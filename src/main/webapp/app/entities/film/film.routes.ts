import { Routes } from '@angular/router';

import { ASC } from 'app/config';
import { userRouteAccessService } from 'app/core/auth';

import FilmResolve from './route/film-routing-resolve.service';

const filmRoute: Routes = [
  {
    path: '',
    loadComponent: () => import('./list/film').then(m => m.Film),
    data: {
      defaultSort: `id,${ASC}`,
    },
    canActivate: [userRouteAccessService],
  },
  {
    path: ':id/view',
    loadComponent: () => import('./detail/film-detail').then(m => m.FilmDetail),
    resolve: {
      film: FilmResolve,
    },
    canActivate: [userRouteAccessService],
  },
  {
    path: 'new',
    loadComponent: () => import('./update/film-update').then(m => m.FilmUpdate),
    resolve: {
      film: FilmResolve,
    },
    canActivate: [userRouteAccessService],
  },
  {
    path: ':id/edit',
    loadComponent: () => import('./update/film-update').then(m => m.FilmUpdate),
    resolve: {
      film: FilmResolve,
    },
    canActivate: [userRouteAccessService],
  },
];

export default filmRoute;
