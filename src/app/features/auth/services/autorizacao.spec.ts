
import { TestBed } from '@angular/core/testing';
import { TokenStorage } from './token-storage';
import { Autorizacao } from './autorizacao';
import { vi } from 'vitest';

describe('Autorizacao', () => {
  let service: Autorizacao;

  const tokenStorageMock = {
    obterToken: vi.fn<() => string | null>()
  };

  beforeEach(() => {
    tokenStorageMock.obterToken.mockReset();

    TestBed.configureTestingModule({
      providers: [
        {
          provide: TokenStorage,
          useValue: tokenStorageMock
        }
      ]
    });

    service = TestBed.inject(Autorizacao);
  });
  it('should return null when there is no token', () => {
  tokenStorageMock.obterToken.mockReturnValue(null);

  expect(service.obterPerfil()).toBeNull();
  });
  it('should return null when token is malformed', () => {
  tokenStorageMock.obterToken.mockReturnValue('token-invalido');

  expect(service.obterPerfil()).toBeNull();
  });
  it('should return null when token has an unknown profile', () => {
  const payload = {
    sub: 'usuario@teste.com',
    perfil: 'GERENTE',
    exp: Math.floor(Date.now() / 1000) + 3600
  };

  const payloadBase64 = btoa(JSON.stringify(payload))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  const token = `header.${payloadBase64}.signature`;

  tokenStorageMock.obterToken.mockReturnValue(token);

  expect(service.obterPerfil()).toBeNull();
  });
  it('should return null when token is expired', () => {
  const payload = {
    sub: 'admin@teste.com',
    perfil: 'ADMIN',
    exp: Math.floor(Date.now() / 1000) - 3600
  };

  const payloadBase64 = btoa(JSON.stringify(payload))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  const token = `header.${payloadBase64}.signature`;

  tokenStorageMock.obterToken.mockReturnValue(token);

  expect(service.obterPerfil()).toBeNull();
  });
  it('should allow ADMIN to manage vehicles', () => {
  const payload = {
    sub: 'admin@teste.com',
    perfil: 'ADMIN',
    exp: Math.floor(Date.now() / 1000) + 3600
  };

  const payloadBase64 = btoa(JSON.stringify(payload))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  tokenStorageMock.obterToken.mockReturnValue(
    `header.${payloadBase64}.signature`
  );

  expect(service.podeGerenciarVeiculos()).toBe(true);
  });
  it('should allow ATENDENTE to manage vehicles', () => {
  const payload = {
    sub: 'atendente@teste.com',
    perfil: 'ATENDENTE',
    exp: Math.floor(Date.now() / 1000) + 3600
  };

  const payloadBase64 = btoa(JSON.stringify(payload))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  tokenStorageMock.obterToken.mockReturnValue(
    `header.${payloadBase64}.signature`
  );

  expect(service.podeGerenciarVeiculos()).toBe(true);
  });
  it('should not allow CLIENTE to manage vehicles', () => {
  const payload = {
    sub: 'cliente@teste.com',
    perfil: 'CLIENTE',
    exp: Math.floor(Date.now() / 1000) + 3600
  };

  const payloadBase64 = btoa(JSON.stringify(payload))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  tokenStorageMock.obterToken.mockReturnValue(
    `header.${payloadBase64}.signature`
  );

  expect(service.podeGerenciarVeiculos()).toBe(false);
  });
  it('should not allow users without token to manage vehicles', () => {
  tokenStorageMock.obterToken.mockReturnValue(null);

  expect(service.podeGerenciarVeiculos()).toBe(false);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
  it('should return ADMIN profile from valid token', () => {
  const payload = {
    sub: 'admin@teste.com',
    perfil: 'ADMIN',
    exp: Math.floor(Date.now() / 1000) + 3600
  };

  const payloadBase64 = btoa(JSON.stringify(payload))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  const token = `header.${payloadBase64}.signature`;

  tokenStorageMock.obterToken.mockReturnValue(token);

  expect(service.obterPerfil()).toBe('ADMIN');
  });
  it('should return ATENDENTE profile from valid token', () => {
  const payload = {
    sub: 'atendente@teste.com',
    perfil: 'ATENDENTE',
    exp: Math.floor(Date.now() / 1000) + 3600
  };

  const payloadBase64 = btoa(JSON.stringify(payload))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  const token = `header.${payloadBase64}.signature`;

  tokenStorageMock.obterToken.mockReturnValue(token);

  expect(service.obterPerfil()).toBe('ATENDENTE');
  });
  it('should return CLIENTE profile from valid token', () => {
  const payload = {
    sub: 'cliente@teste.com',
    perfil: 'CLIENTE',
    exp: Math.floor(Date.now() / 1000) + 3600
  };

  const payloadBase64 = btoa(JSON.stringify(payload))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  const token = `header.${payloadBase64}.signature`;

  tokenStorageMock.obterToken.mockReturnValue(token);

  expect(service.obterPerfil()).toBe('CLIENTE');
  });
});
