
import { TestBed } from '@angular/core/testing';
import { TokenStorage } from './token-storage';
import { PLATFORM_ID } from '@angular/core';

describe('TokenStorage', () => {
  let service: TokenStorage;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TokenStorage);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
  it('should save token in localStorage', () => {
    service.salvarToken('token-teste');

    expect(localStorage.getItem('auth_token'))
      .toBe('token-teste');
  });
  it('should retrieve token from localStorage', () => {
    localStorage.setItem('auth_token', 'token-teste');

    const token = service.obterToken();

    expect(token).toBe('token-teste');
  });
  it('should remove token from localStorage', () => {
    localStorage.setItem('auth_token', 'token-teste');

    service.removerToken();

    expect(localStorage.getItem('auth_token')).toBeNull();
  });
  it('should return null when no token exists', () => {
    localStorage.removeItem('auth_token');

    const token = service.obterToken();

    expect(token).toBeNull();
  });
  it('should not access localStorage on server', () => {
    TestBed.resetTestingModule();

    TestBed.configureTestingModule({
      providers: [
        {
          provide: PLATFORM_ID,
          useValue: 'server'
        }
      ]
    });

    const serverService = TestBed.inject(TokenStorage);

    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem');
    const removeItemSpy = vi.spyOn(Storage.prototype, 'removeItem');

    serverService.salvarToken('token-teste');
    serverService.removerToken();

    expect(serverService.obterToken()).toBeNull();
    expect(setItemSpy).not.toHaveBeenCalled();
    expect(removeItemSpy).not.toHaveBeenCalled();

    setItemSpy.mockRestore();
    removeItemSpy.mockRestore();
  })
});
