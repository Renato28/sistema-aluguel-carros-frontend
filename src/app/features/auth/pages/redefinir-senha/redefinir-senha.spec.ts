
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { RedefinirSenha } from './redefinir-senha';
import { Auth } from '../../services/auth';

describe('RedefinirSenha', () => {
  let component: RedefinirSenha;

  const authMock = {
    redefinirSenha: vi.fn()
  };

  beforeEach(async () => {
    authMock.redefinirSenha.mockReturnValue(
      of({ mensagem: 'Senha redefinida com sucesso.' })
    );

    authMock.redefinirSenha.mockClear();

    await TestBed.configureTestingModule({
      imports: [RedefinirSenha],
      providers: [
        provideRouter([]),
        {
          provide: Auth,
          useValue: authMock
        },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              queryParamMap: {
                get: (param: string) =>
                  param === 'token' ? 'token-teste-123' : null
              }
            }
          }
        }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(RedefinirSenha);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have an invalid form initially', () => {
    expect(component.redefinirSenhaForm.invalid).toBe(true);
  });

  it('should reject passwords shorter than 8 characters', () => {
    component.redefinirSenhaForm.controls.novaSenha.setValue('1234567');
    component.redefinirSenhaForm.controls.confirmarSenha.setValue('1234567');

    expect(component.redefinirSenhaForm.invalid).toBe(true);
  });

  it('should reject different passwords', () => {
    component.redefinirSenhaForm.controls.novaSenha.setValue('senha123');
    component.redefinirSenhaForm.controls.confirmarSenha.setValue('senha456');

    expect(component.redefinirSenhaForm.hasError('senhasDiferentes')).toBe(true);
    expect(component.redefinirSenhaForm.invalid).toBe(true);
  });

  it('should mark all fields as touched when submitting an invalid form', () => {
    component.onSubmit();

    expect(component.redefinirSenhaForm.controls.novaSenha.touched).toBe(true);
    expect(component.redefinirSenhaForm.controls.confirmarSenha.touched).toBe(true);
    expect(authMock.redefinirSenha).not.toHaveBeenCalled();
  });

  it('should reset password successfully', () => {
    component.redefinirSenhaForm.setValue({
      novaSenha: 'senha123',
      confirmarSenha: 'senha123'
    });

    component.onSubmit();

    expect(authMock.redefinirSenha).toHaveBeenCalledWith({
      token: 'token-teste-123',
      novaSenha: 'senha123'
    });

    expect(component.mensagemSucesso).toContain('Senha redefinida');
    expect(component.carregando).toBe(false);
    expect(component.redefinirSenhaForm.value.novaSenha).toBeNull();
  });

  it('should display an error when password reset fails', () => {
    authMock.redefinirSenha.mockReturnValue(
      throwError(() => ({
        error: { mensagem: 'Token inválido ou expirado.' }
      }))
    );

    component.redefinirSenhaForm.setValue({
      novaSenha: 'senha123',
      confirmarSenha: 'senha123'
    });

    component.onSubmit();

    expect(component.mensagemErro).toBe('Token inválido ou expirado.');
    expect(component.carregando).toBe(false);
  });
});
