
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { Cadastro } from './cadastro';
import { Auth } from '../../services/auth';

describe('Cadastro', () => {
  let component: Cadastro;

  const authMock = {
    cadastrarCliente: vi.fn()
  };

  beforeEach(async () => {
    authMock.cadastrarCliente.mockReturnValue(of(undefined));

    await TestBed.configureTestingModule({
      imports: [Cadastro],
      providers: [
        provideRouter([]),
        {
          provide: Auth,
          useValue: authMock
        }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(Cadastro);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have an invalid form initially', () => {
    expect(component.cadastroForm.invalid).toBe(true);
  });

  it('should mark all fields as touched when submitting an invalid form', () => {
    component.onSubmit();

    expect(component.cadastroForm.controls.nome.touched).toBe(true);
    expect(component.cadastroForm.controls.cpf.touched).toBe(true);
    expect(authMock.cadastrarCliente).not.toHaveBeenCalled();
  });

  it('should register a client successfully', () => {
    component.cadastroForm.setValue({
      nome: 'João da Silva',
      cpf: '12345678901',
      email: 'joao@email.com',
      senha: 'senha123',
      telefone: '21999999999',
      dataNascimento: '1995-05-10'
    });

    console.log('FORMULÁRIO VÁLIDO:', component.cadastroForm.valid);

    console.log(
        'CAMPOS INVÁLIDOS:',
    Object.entries(component.cadastroForm.controls)
        .filter(([, controle]) => controle.invalid)
        .map(([nome, controle]) => ({
        nome,
        valor: controle.value,
        erros: controle.errors
        }))
    );

    component.onSubmit();

    expect(authMock.cadastrarCliente).toHaveBeenCalledWith({
      nome: 'João da Silva',
      cpf: '12345678901',
      email: 'joao@email.com',
      senha: 'senha123',
      telefone: '21999999999',
      dataNascimento: '1995-05-10'
    });

    expect(component.mensagemSucesso).toContain('Cadastro realizado');
    expect(component.carregando).toBe(false);
  });

  it('should display an error when registration fails', () => {
    authMock.cadastrarCliente.mockReturnValue(
      throwError(() => new Error('Erro no cadastro'))
    );

    component.cadastroForm.setValue({
      nome: 'João da Silva',
      cpf: '12345678901',
      email: 'joao@email.com',
      senha: 'senha123',
      telefone: '',
      dataNascimento: ''
    });

    expect(component.cadastroForm.valid).toBe(true);

    component.onSubmit();

    expect(component.mensagemErro).toContain(
      'Não foi possível realizar o cadastro'
    );
    expect(component.carregando).toBe(false);
  });

  it('should reject passwords shorter than 8 characters', () => {
    component.cadastroForm.controls.senha.setValue('1234567');

    expect(component.cadastroForm.controls.senha.invalid).toBe(true);
  });

  it('should reject CPF with an invalid number of digits', () => {
    component.cadastroForm.controls.cpf.setValue('123456789');

    expect(component.cadastroForm.controls.cpf.invalid).toBe(true);
  });
});
