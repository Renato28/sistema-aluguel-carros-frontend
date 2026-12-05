import { TestBed } from '@angular/core/testing';
import {
  provideHttpClient,
  HttpErrorResponse
} from '@angular/common/http';
import {
  provideHttpClientTesting,
  HttpTestingController
} from '@angular/common/http/testing';
import { CategoriaService } from './categoria';
import { CategoriaRequest } from '../models/categoria-request';
import { Categoria } from '../models/categoria';

describe('CategoriaService', () => {
  let service: CategoriaService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(CategoriaService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
  it('should list all categories', () => {
  const categoriasMock: Categoria[] = [
    {
      id: 1,
      nome: 'Picape',
      descricao: 'Veículos utilitários com caçamba.',
      ativa: true
    },
    {
      id: 2,
      nome: 'SUV',
      descricao: 'Veículos utilitários esportivos.',
      ativa: true
    }
  ];

  service.listarTodas().subscribe(categorias => {
    expect(categorias).toEqual(categoriasMock);
  });

  const request = httpMock.expectOne('http://localhost:8080/api/categorias');

  expect(request.request.method).toBe('GET');

  request.flush(categoriasMock);
});
it('should register a category', () => {
  const requestMock: CategoriaRequest = {
    nome: 'Picape',
    descricao: 'Veículos utilitários com caçamba.'
  };

  const categoriaMock: Categoria = {
    id: 1,
    nome: 'Picape',
    descricao: 'Veículos utilitários com caçamba.',
    ativa: true
  };

  service.cadastrar(requestMock).subscribe(categoria => {
    expect(categoria).toEqual(categoriaMock);
  });

  const request = httpMock.expectOne('http://localhost:8080/api/categorias');

  expect(request.request.method).toBe('POST');
  expect(request.request.body).toEqual(requestMock);

  request.flush(categoriaMock);
});
it('should handle an error when registering a category', () => {
  const requestMock: CategoriaRequest = {
    nome: 'Picape',
    descricao: 'Veículos utilitários com caçamba.'
  };

  let erroRecebido: HttpErrorResponse | undefined;

  service.cadastrar(requestMock).subscribe({
    error: (erro: HttpErrorResponse) => {
      erroRecebido = erro;
    }
  });

  const request = httpMock.expectOne('http://localhost:8080/api/categorias');

  request.flush(
    { mensagem: 'Já existe uma categoria com esse nome.' },
    { status: 409, statusText: 'Conflict' }
  );

  expect(erroRecebido).toBeInstanceOf(HttpErrorResponse);
  expect(erroRecebido?.status).toBe(409);
});
});
