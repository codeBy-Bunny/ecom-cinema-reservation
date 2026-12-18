import { Routes } from '@angular/router';

import { ASC } from 'app/config';
import { userRouteAccessService } from 'app/core/auth';

import ReservationResolve from './route/reservation-routing-resolve.service';

const reservationRoute: Routes = [
  {
    path: '',
    loadComponent: () => import('./list/reservation').then(m => m.Reservation),
    data: {
      defaultSort: `id,${ASC}`,
    },
    canActivate: [userRouteAccessService],
  },
  {
    path: ':id/view',
    loadComponent: () => import('./detail/reservation-detail').then(m => m.ReservationDetail),
    resolve: {
      reservation: ReservationResolve,
    },
    canActivate: [userRouteAccessService],
  },
  {
    path: 'new',
    loadComponent: () => import('./update/reservation-update').then(m => m.ReservationUpdate),
    resolve: {
      reservation: ReservationResolve,
    },
    canActivate: [userRouteAccessService],
  },
  {
    path: ':id/edit',
    loadComponent: () => import('./update/reservation-update').then(m => m.ReservationUpdate),
    resolve: {
      reservation: ReservationResolve,
    },
    canActivate: [userRouteAccessService],
  },
];

export default reservationRoute;
