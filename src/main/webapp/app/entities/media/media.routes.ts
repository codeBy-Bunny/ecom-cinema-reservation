import { Routes } from '@angular/router';

import { ASC } from 'app/config';
import { userRouteAccessService } from 'app/core/auth';

import MediaResolve from './route/media-routing-resolve.service';

const mediaRoute: Routes = [
  {
    path: '',
    loadComponent: () => import('./list/media').then(m => m.Media),
    data: {
      defaultSort: `id,${ASC}`,
    },
    canActivate: [userRouteAccessService],
  },
  {
    path: ':id/view',
    loadComponent: () => import('./detail/media-detail').then(m => m.MediaDetail),
    resolve: {
      media: MediaResolve,
    },
    canActivate: [userRouteAccessService],
  },
  {
    path: 'new',
    loadComponent: () => import('./update/media-update').then(m => m.MediaUpdate),
    resolve: {
      media: MediaResolve,
    },
    canActivate: [userRouteAccessService],
  },
  {
    path: ':id/edit',
    loadComponent: () => import('./update/media-update').then(m => m.MediaUpdate),
    resolve: {
      media: MediaResolve,
    },
    canActivate: [userRouteAccessService],
  },
];

export default mediaRoute;
