import { Routes } from '@angular/router';

import { userRouteAccessService } from 'app/core/auth';
import { Authority } from 'app/shared/jhipster/constants';

import { errorRoute } from './layouts/error/error.route';

const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./home/home'),
    title: 'Cinéma NanataSha - Accueil',
  },
  {
    path: '',
    loadComponent: () => import('./layouts/navbar/navbar'),
    outlet: 'navbar',
  },
  {
    path: 'admin',
    data: {
      authorities: [Authority.ADMIN],
    },
    canActivate: [userRouteAccessService],
    loadChildren: () => import('./admin/admin.routes'),
  },
  {
    path: 'account',
    loadChildren: () => import('./account/account.route'),
  },
  {
    path: 'account/history',
    loadComponent: () => import('./components/reservation-history/reservation-history'),
    title: 'Historique des réservations',
  },
  {
    path: 'ticket-history/:reservationId',
    loadComponent: () => import('./components/ticket-history/ticket-history'),
    title: 'Historique des réservations',
  },
  {
    path: 'login',
    loadComponent: () => import('./login/login'),
    title: 'Authentification',
  },
  {
    path: '',
    loadChildren: () => import('./entities/entity.routes'),
  },
  {
    path: 'seances/:id',
    loadComponent: () => import('./components/seances-film/seances-film'),
  },
  {
    path: 'panier',
    loadComponent: () => import('./components/cart/cart'),
    title: 'Cinéma NanataSha - Panier',
  },
  {
    path: 'prochaines-seances',
    loadComponent: () => import('./components/upcoming-sessions/upcoming-sessions'),
    title: 'Prochaines séances',
  },
  {
    path: 'paiement/success',
    loadComponent: () => import('./components/payment/payment'),
    title: 'Cinéma NanataSha - Paiement réussi',
  },
  ...errorRoute,
];

export default routes;
