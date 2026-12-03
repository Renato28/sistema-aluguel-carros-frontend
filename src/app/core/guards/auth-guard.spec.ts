
import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  CanActivateFn,
  provideRouter,
  RouterStateSnapshot,
  UrlTree
} from '@angular/router';
import { TokenStorage } from '../../features/auth/services/token-storage';
import { authGuard } from './auth-guard';

describe('authGuard', () => {
  let token: string | null;

  const tokenStorageMock = {
    obterToken: () => token
  };

  const executeGuard: CanActivateFn = (...guardParameters) =>
    TestBed.runInInjectionContext(() =>
      authGuard(...guardParameters)
    );

  beforeEach(() => {
    token = 'jwt-token';

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: TokenStorage,
          useValue: tokenStorageMock
        }
      ]
    });
  });

  it('should allow access when token exists', () => {
    const result = executeGuard(
      {} as ActivatedRouteSnapshot,
      { url: '/categorias' } as RouterStateSnapshot
    );

    expect(result).toBe(true);
  });

  it('should redirect to login when token does not exist', () => {
    token = null;

    const result = executeGuard(
      {} as ActivatedRouteSnapshot,
      { url: '/categorias' } as RouterStateSnapshot
    );

    expect(result).toBeInstanceOf(UrlTree);

    expect((result as UrlTree).queryParams['returnUrl'])
      .toBe('/categorias');
  });
});
