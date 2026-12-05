
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { Router } from '@angular/router';
import { Login } from './login';
import { Auth } from '../../services/auth';

describe('Login', () => {
  let component: Login;
  let fixture: ComponentFixture<Login>;

  let authService: {
    login: ReturnType<typeof vi.fn>;
  };

  let router: {
    navigate: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    authService = {
      login: vi.fn()
    };

    router = {
      navigate: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [
        { provide: Auth, useValue: authService },
        { provide: Router, useValue: router }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;

    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
  it('should have invalid initially', () => {
    expect(component.loginForm.valid).toBe(false);
  })
  it('should validate email format', () => {
    const email = component.loginForm.controls.email;

    email.setValue('email-invalido');

    expect(email.valid).toBe(false);

    email.setValue('usuario@email.com');

    expect(email.valid).toBe(true);
  })
  it('should validate password minimum length', () => {
    const senha = component.loginForm.controls.senha;

    senha.setValue('12345');

    expect(senha.valid).toBe(false);

    senha.setValue('123456');

    expect(senha.valid).toBe(true);
  })
  it('should not call auth service when form is invalid', () => {
    component.onSubmit();

    expect(authService.login).not.toHaveBeenCalled();
    expect(component.loginForm.controls.email.touched).toBe(true);
    expect(component.loginForm.controls.senha.touched).toBe(true);
  })
  it('should navigate to categories after successful login', () => {
    authService.login.mockReturnValue(of(null));

    component.loginForm.controls.email.setValue('usuario@email.com');
    component.loginForm.controls.senha.setValue('123456');

    component.onSubmit();

    expect(authService.login).toHaveBeenCalledWith({
      email: 'usuario@email.com',
      senha: '123456'
    });

    expect(router.navigate).toHaveBeenCalledWith(['/categorias']);
  })
  it('should display error message when login fails', () => {
    authService.login.mockReturnValue(
      throwError(() => new Error('Credenciais inválidas'))
    );

    component.loginForm.controls.email.setValue('usuario@email.com');
    component.loginForm.controls.senha.setValue('123456');

    component.onSubmit();

    expect(authService.login).toHaveBeenCalled();

    expect(component.mensagemErro).toBe(
      'E-mail ou senha inválidos.'
    );

    expect(router.navigate).not.toHaveBeenCalled();
  })
  it('should clear previous error message on new login attempt', () => {
    authService.login.mockReturnValue(of(null));

    component.mensagemErro = 'E-mail ou senha inválidos';

    component.loginForm.controls.email.setValue('usuario@email.com');
    component.loginForm.controls.senha.setValue('123456');

    component.onSubmit();

    expect(component.mensagemErro).toBe('');
  })
});
