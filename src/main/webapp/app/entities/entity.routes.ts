import { Routes } from '@angular/router';

const routes: Routes = [
  {
    path: 'user-management',
    title: 'UserManagements',
    loadChildren: () => import('./admin/user-management/user-management.routes'),
  },
  {
    path: 'authority',
    title: 'Authorities',
    loadChildren: () => import('./admin/authority/authority.routes'),
  },
  {
    path: 'film',
    title: 'Films',
    loadChildren: () => import('./film/film.routes'),
  },
  {
    path: 'media',
    title: 'Medias',
    loadChildren: () => import('./media/media.routes'),
  },
  {
    path: 'seance',
    title: 'Seances',
    loadChildren: () => import('./seance/seance.routes'),
  },
  {
    path: 'place',
    title: 'Places',
    loadChildren: () => import('./place/place.routes'),
  },
  {
    path: 'reservation',
    title: 'Reservations',
    loadChildren: () => import('./reservation/reservation.routes'),
  },
  {
    path: 'ticket',
    title: 'Tickets',
    loadChildren: () => import('./ticket/ticket.routes'),
  },
  // jhipster-needle-add-entity-route - JHipster will add entity modules routes here
];

export default routes;
