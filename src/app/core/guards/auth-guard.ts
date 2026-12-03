
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { TokenStorage } from '../../features/auth/services/token-storage';

export const authGuard: CanActivateFn = (route, state) => {
  const tokenStorage = inject(TokenStorage);
  const router = inject(Router);

  const token = tokenStorage.obterToken();

  if (token) {
    return true;
  }

  return router.createUrlTree(['/'], {
    queryParams: { returnUrl: state.url }
  });
};
