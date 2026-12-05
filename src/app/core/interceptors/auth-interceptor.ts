
import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { TokenStorage } from '../../features/auth/services/token-storage';

export const authInterceptor: HttpInterceptorFn = (req, next) => {

  const tokenStorage = inject(TokenStorage);
  const token = tokenStorage.obterToken();

  const isApiRequest = req.url.startsWith('http://localhost:8080/api/');
  const isAuthRequest = req.url.startsWith('http://localhost:8080/api/auth/');

  if (token && isApiRequest && !isAuthRequest) {
    const authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });

    return next(authReq);
  }

  return next(req);
};
