import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { ListaCategorias } from './lista-categorias';
import { CategoriaService } from '../../services/categoria';
import { Categoria } from '../../models/categoria';

describe('ListaCategorias', () => {
  let component: ListaCategorias;
  let fixture: ComponentFixture<ListaCategorias>;
  let categoriaService: {
  listarTodas: ReturnType<typeof vi.fn>;
  cadastrar: ReturnType<typeof vi.fn>;
};

beforeEach(async () => {
  categoriaService = {
    listarTodas: vi.fn().mockReturnValue(of([])),
    cadastrar: vi.fn()
  };

await TestBed.configureTestingModule({
  imports: [ListaCategorias],
  providers: [
    { provide: CategoriaService, useValue: categoriaService }
    ]
  }).compileComponents();

    fixture = TestBed.createComponent(ListaCategorias);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
  it('should load categories on initialization', () => {
  const categoriasMock: Categoria[] = [
    {
      id: 1,
      nome: 'Picape',
      descricao: 'Veículos utilitários com caçamba.',
      ativa: true
    }
  ];

  categoriaService.listarTodas.mockReturnValue(of(categoriasMock));

  component.listarCategorias();

  expect(categoriaService.listarTodas).toHaveBeenCalled();
  expect(component.categorias).toEqual(categoriasMock);
  expect(component.carregando).toBe(false);
  });
  it('should handle an error when loading categories', () => {
  categoriaService.listarTodas.mockReturnValue(
    throwError(() => new Error('Erro ao carregar categorias'))
  );

  component.listarCategorias();

  expect(categoriaService.listarTodas).toHaveBeenCalled();
  expect(component.erro).toBe('Não foi possível carregar as categorias.');
  expect(component.carregando).toBe(false);
  });
  it('should register a category successfully', () => {
  const categoriaMock: Categoria = {
    id: 1,
    nome: 'Picape',
    descricao: 'Veículos utilitários com caçamba.',
    ativa: true
  };

  categoriaService.cadastrar.mockReturnValue(of(categoriaMock));

  component.nome = 'Picape';
  component.descricao = 'Veículos utilitários com caçamba.';

  const form = {
    resetForm: vi.fn()
  } as any;

  component.cadastrar(form);

  expect(categoriaService.cadastrar).toHaveBeenCalledWith({
    nome: 'Picape',
    descricao: 'Veículos utilitários com caçamba.'
  });

  expect(component.mensagemSucesso).toBe('Categoria cadastrada com sucesso.');
  expect(component.nome).toBe('');
  expect(component.descricao).toBe('');
  expect(component.mostrarFormulario).toBe(false);
  expect(component.salvando).toBe(false);
  expect(form.resetForm).toHaveBeenCalled();
  });
  it('should not register a category without a name', () => {
  component.nome = '   ';
  component.descricao = 'Descrição de teste';

  component.cadastrar({ resetForm: vi.fn() } as any);

  expect(categoriaService.cadastrar).not.toHaveBeenCalled();
  expect(component.erroFormulario).toBe(
    'O nome da categoria é obrigatório.'
  );
  expect(component.salvando).toBe(false);
  });
  it('should handle a duplicate category error', () => {
  const erro = new HttpErrorResponse({
    status: 409,
    error: {
      mensagem: 'Já existe uma categoria com esse nome.'
    }
  });

  categoriaService.cadastrar.mockReturnValue(
    throwError(() => erro)
  );

  component.nome = 'Picape';
  component.descricao = 'Veículos utilitários.';

  component.cadastrar({ resetForm: vi.fn() } as any);

  expect(component.erroFormulario).toBe(
    'Já existe uma categoria com esse nome.'
  );
  expect(component.salvando).toBe(false);
  });
  it('should handle a validation error when registering a category', () => {
  const erro = new HttpErrorResponse({
    status: 400,
    error: {
      mensagem: 'Erro de validação.',
      erros: {
        nome: 'O nome da categoria é obrigatório.'
      }
    }
  });

  categoriaService.cadastrar.mockReturnValue(
    throwError(() => erro)
  );

  component.nome = 'Picape';
  component.descricao = 'Veículos utilitários.';

  component.cadastrar({ resetForm: vi.fn() } as any);

  expect(component.erroFormulario).toBe(
    'O nome da categoria é obrigatório.'
  );
  expect(component.salvando).toBe(false);
 });
 it('should handle a forbidden error when registering a category', () => {
  const erro = new HttpErrorResponse({
    status: 403,
    statusText: 'Forbidden'
  });

  categoriaService.cadastrar.mockReturnValue(
    throwError(() => erro)
  );

  component.nome = 'Picape';
  component.descricao = 'Veículos utilitários.';

  component.cadastrar({ resetForm: vi.fn() } as any);

  expect(component.erroFormulario).toBe(
    'Você não tem permissão para cadastrar categorias.'
  );
  expect(component.salvando).toBe(false);
 });
 it('should handle an unexpected error when registering a category', () => {
  const erro = new HttpErrorResponse({
    status: 500,
    error: {
      mensagem: 'Erro interno do servidor.'
    }
  });

  categoriaService.cadastrar.mockReturnValue(
    throwError(() => erro)
  );

  component.nome = 'Picape';
  component.descricao = 'Veículos utilitários.';

  component.cadastrar({ resetForm: vi.fn() } as any);

  expect(component.erroFormulario).toBe(
    'Erro interno do servidor.'
  );
  expect(component.salvando).toBe(false);
  });
});
