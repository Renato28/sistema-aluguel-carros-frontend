import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  provideHttpClientTesting,
  HttpTestingController
} from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { vi } from 'vitest';
import { Auth } from './auth';
import { TokenStorage } from './token-storage';

describe('Auth', () => {
  let service: Auth;
  let httpMock: HttpTestingController;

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
        provideHttpClientTesting(),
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

    httpMock = TestBed.inject(HttpTestingController);
    service = TestBed.inject(Auth);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
  it('should remove previous token before login', () => {
  const login$ = service.login({
    email: 'usuario@email.com',
    senha: '123456'
  });

  expect(tokenStorageMock.removerToken).toHaveBeenCalled();

  login$.subscribe();

  const request = httpMock.expectOne(
    'http://localhost:8080/api/auth/login'
  );

  expect(request.request.method).toBe('POST');

  request.flush({
    token: 'novo-token',
    tipo: 'Bearer',
    expiresIn: 3600000
    });
  });
  it('should save new token after successful login', () => {
  service.login({
    email: 'usuario@email.com',
    senha: '123456'
  }).subscribe();

  const request = httpMock.expectOne(
    'http://localhost:8080/api/auth/login'
  );

  request.flush({
    token: 'novo-token',
    tipo: 'Bearer',
    expiresIn: 3600000
  });

  expect(tokenStorageMock.salvarToken)
    .toHaveBeenCalledWith('novo-token');
  });

  it('should not save token when login fails', () => {
  service.login({
    email: 'usuario@email.com',
    senha: 'senha-errada'
  }).subscribe({
    error: () => {}
  });

  const request = httpMock.expectOne(
    'http://localhost:8080/api/auth/login'
  );

  request.flush(
    { mensagem: 'Credenciais inválidas' },
    { status: 401, statusText: 'Unauthorized' }
  );

  expect(tokenStorageMock.salvarToken).not.toHaveBeenCalled();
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