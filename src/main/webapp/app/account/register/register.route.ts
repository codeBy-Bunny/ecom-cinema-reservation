import { Route } from '@angular/router';

import Register from './register';

const registerRoute: Route = {
  path: 'register',
  component: Register,
  title: 'Création de compte utilisateur',
};

export default registerRoute;
