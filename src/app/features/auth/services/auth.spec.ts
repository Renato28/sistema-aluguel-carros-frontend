import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { vi } from 'vitest';
import { Auth } from './auth';
import { TokenStorage } from './token-storage';

describe('Auth', () => {
  let service: Auth;

  let tokenStorageMock: Pick<
    TokenStorage,
    'salvarToken' | 'obterToken' | 'removerToken'
  >;

  let routerMock: Pick<Router, 'navigate'>;

  beforeEach(() => {
    tokenStorageMock = {
      salvarToken: vi.fn(),
      obterToken: vi.fn(),
      removerToken: vi.fn()
    };

    routerMock = {
      navigate: vi.fn()
    };

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        {
          provide: TokenStorage,
          useValue: tokenStorageMock
        },
        {
          provide: Router,
          useValue: routerMock
        }
      ]
    });

    service = TestBed.inject(Auth);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should remove token when logging out', () => {
    service.logout();

    expect(tokenStorageMock.removerToken).toHaveBeenCalled();
  });

  it('should redirect to login when logging out', () => {
    service.logout();

    expect(routerMock.navigate).toHaveBeenCalledWith(['/']);
  });
});