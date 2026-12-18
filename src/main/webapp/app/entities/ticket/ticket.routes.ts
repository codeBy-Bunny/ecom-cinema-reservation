import { Routes } from '@angular/router';

import { ASC } from 'app/config';
import { userRouteAccessService } from 'app/core/auth';

import TicketResolve from './route/ticket-routing-resolve.service';

const ticketRoute: Routes = [
  {
    path: '',
    loadComponent: () => import('./list/ticket').then(m => m.Ticket),
    data: {
      defaultSort: `id,${ASC}`,
    },
    canActivate: [userRouteAccessService],
  },
  {
    path: ':id/view',
    loadComponent: () => import('./detail/ticket-detail').then(m => m.TicketDetail),
    resolve: {
      ticket: TicketResolve,
    },
    canActivate: [userRouteAccessService],
  },
  {
    path: 'new',
    loadComponent: () => import('./update/ticket-update').then(m => m.TicketUpdate),
    resolve: {
      ticket: TicketResolve,
    },
    canActivate: [userRouteAccessService],
  },
  {
    path: ':id/edit',
    loadComponent: () => import('./update/ticket-update').then(m => m.TicketUpdate),
    resolve: {
      ticket: TicketResolve,
    },
    canActivate: [userRouteAccessService],
  },
];

export default ticketRoute;
