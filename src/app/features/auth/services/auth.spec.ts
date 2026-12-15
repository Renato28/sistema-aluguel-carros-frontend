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
  it('should initialize authentication as false when there is no token', () => {
  expect(service.autenticado()).toBe(false);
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
  it('should update authentication to true after successful login', () => {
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

  expect(service.autenticado()).toBe(true);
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
  it('should update authentication to false when logging out', () => {
  service.logout();

  expect(service.autenticado()).toBe(false);
  });

  it('should redirect to login when logging out', () => {
    service.logout();

    expect(routerMock.navigate).toHaveBeenCalledWith(['/']);
  });
  it('should register a new Client', () => {
    const cliente = {
      nome: 'João da Silva',
      cpf: '12345678901',
      email: 'joao@email.com',
      senha: 'senha123',
      telefone: '21999999999',
      dataNascimento: '1995-05-10'
    };

    service.cadastrarCliente(cliente).subscribe();

    const request = httpMock.expectOne(
      'http://localhost:8080/api/auth/cadastro'
    );

    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(cliente);

    request.flush(null, {
      status: 201,
      statusText: 'created'
    });
  })
  it('should request password recovery', () => {
    const dados = {
      email: 'joao@email.com'
    };

    service.recuperarSenha(dados).subscribe(response => {
      expect(response.mensagem).toBe(
        'Se o e-mail estiver cadastrado, você receberá as instruções para recuperar a senha.'
      );
    });

    const request = httpMock.expectOne(
      'http://localhost:8080/api/auth/recuperar-senha'
    );

    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(dados);

    request.flush({
      mensagem: 'Se o e-mail estiver cadastrado, você receberá as instruções para recuperar a senha.'
    });
  });
  it('should reset password using recovery token', () => {
    const dados = {
      token: 'token-de-recuperacao',
      novaSenha: 'novasenha123'
    };

    service.redefinirSenha(dados).subscribe(response => {
      expect(response.mensagem).toBe('senha redefinida com sucesso');
    });

    const request = httpMock.expectOne(
      'http://localhost:8080/api/auth/redefinir-senha'
    );

    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(dados);

    request.flush({
      mensagem: 'senha redefinida com sucesso'
    });
  })
});