import { Routes } from '@angular/router';

import { ASC } from 'app/config';
import { userRouteAccessService } from 'app/core/auth';

import SeanceResolve from './route/seance-routing-resolve.service';

const seanceRoute: Routes = [
  {
    path: '',
    loadComponent: () => import('./list/seance').then(m => m.Seance),
    data: {
      defaultSort: `id,${ASC}`,
    },
    canActivate: [userRouteAccessService],
  },
  {
    path: ':id/view',
    loadComponent: () => import('../../components/session-detail/session-detail').then(m => m.SessionDetail),
    canActivate: [userRouteAccessService],
  },
  {
    path: 'new',
    loadComponent: () => import('./update/seance-update').then(m => m.SeanceUpdate),
    resolve: {
      seance: SeanceResolve,
    },
    canActivate: [userRouteAccessService],
  },
  {
    path: ':id/edit',
    loadComponent: () => import('./update/seance-update').then(m => m.SeanceUpdate),
    resolve: {
      seance: SeanceResolve,
    },
    canActivate: [userRouteAccessService],
  },
];

export default seanceRoute;
