import { TestBed } from '@angular/core/testing';
import {
  HttpClient,
  HttpInterceptorFn,
  provideHttpClient,
  withInterceptors
} from '@angular/common/http';
import {
  provideHttpClientTesting,
  HttpTestingController
} from '@angular/common/http/testing';
import { authInterceptor } from './auth-interceptor';
import { TokenStorage } from '../../features/auth/services/token-storage';
import { vi } from 'vitest';

describe('authInterceptor', () => {
  const interceptor: HttpInterceptorFn = (req, next) =>
    TestBed.runInInjectionContext(() => authInterceptor(req, next));

  let httpMock: HttpTestingController;
  let http: HttpClient;

  let tokenStorageMock: Pick<
  TokenStorage,
  'salvarToken' | 'obterToken' | 'removerToken'
  >;

  beforeEach(() => {
  tokenStorageMock = {
    salvarToken: vi.fn(),
    obterToken: vi.fn().mockReturnValue('token-teste'),
    removerToken: vi.fn()
  };

  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(
        withInterceptors([authInterceptor])
      ),
      provideHttpClientTesting(),
      {
        provide: TokenStorage,
        useValue: tokenStorageMock
      }
    ]
  });

  httpMock = TestBed.inject(HttpTestingController);
  http = TestBed.inject(HttpClient);
  });

  it('should be created', () => {
    expect(interceptor).toBeTruthy();
  });
  it('should add Authorization header to protected API requests', () => {
  http.get('http://localhost:8080/api/categorias').subscribe();

  const request = httpMock.expectOne(
    'http://localhost:8080/api/categorias'
  );

  expect(request.request.headers.get('Authorization'))
    .toBe('Bearer token-teste');

  request.flush([]);
  });
  it('should not add Authorization header to login requests', () => {
  http.post(
    'http://localhost:8080/api/auth/login',
    {
      email: 'usuario@email.com',
      senha: '123456'
    }
  ).subscribe();

  const request = httpMock.expectOne(
    'http://localhost:8080/api/auth/login'
  );

  expect(request.request.headers.has('Authorization')).toBe(false);

  request.flush({
    token: 'novo-token',
    tipo: 'Bearer',
    expiresIn: 3600000
    });
  });
});
