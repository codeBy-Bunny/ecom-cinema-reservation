import { Route } from '@angular/router';

import { userRouteAccessService } from 'app/core/auth';

import Password from './password';

const passwordRoute: Route = {
  path: 'password',
  component: Password,
  title: 'Mot de passe',
  canActivate: [userRouteAccessService],
};

export default passwordRoute;
