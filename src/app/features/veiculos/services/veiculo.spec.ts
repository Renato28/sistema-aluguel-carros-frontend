import { TestBed } from '@angular/core/testing';
import {
  provideHttpClient,
  HttpErrorResponse
} from '@angular/common/http';
import {
  provideHttpClientTesting,
  HttpTestingController
} from '@angular/common/http/testing';
import { VeiculoService } from './veiculo';
import { Veiculo } from '../models/veiculo';
import { VeiculoRequest } from '../models/veiculo-request';

describe('VeiculoService', () => {
  let service: VeiculoService;
  let httpMock: HttpTestingController;

  const apiUrl = 'http://localhost:8080/api/veiculos';

  const veiculoMock: Veiculo = {
    id: 1,
    categoriaId: 1,
    categoriaNome: 'SUV',
    marca: 'Toyota',
    modelo: 'Corolla Cross',
    anoFabricacao: 2025,
    placa: 'ABC1D23',
    cor: 'Prata',
    quilometragem: 1000,
    valorDiaria: 250,
    status: 'DISPONIVEL'
  };

  const veiculoRequestMock: VeiculoRequest = {
    categoriaId: 1,
    marca: 'Toyota',
    modelo: 'Corolla Cross',
    anoFabricacao: 2025,
    placa: 'ABC1D23',
    cor: 'Prata',
    quilometragem: 1000,
    valorDiaria: 250
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(VeiculoService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
  it('should register a vehicle', () => {
    service.cadastrar(veiculoRequestMock).subscribe(response => {
      expect(response).toEqual(veiculoMock);
    })

    const req = httpMock.expectOne(apiUrl);

    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(veiculoRequestMock);

    req.flush(veiculoMock);
  });
  it('should list all vehicles', () => {
    const veiculosMock: Veiculo[] = [veiculoMock];

    service.listarTodos().subscribe(response => {
      expect(response).toEqual(veiculosMock);
      expect(response.length).toBe(1);
    });

    const req = httpMock.expectOne(apiUrl);

    expect(req.request.method).toBe('GET');

    req.flush(veiculosMock);
  });
  it('should find a vehicle by id', () => {
    service.buscarPorId(1).subscribe(response => {
      expect(response).toEqual(veiculoMock);
    });

    const req = httpMock.expectOne(`${apiUrl}/1`);

    expect(req.request.method).toBe('GET');

    req.flush(veiculoMock);
  });
  it('should update a vehicle', () => {
    service.atualizar(1, veiculoRequestMock).subscribe(response => {
      expect(response).toEqual(veiculoMock);
    });

    const req = httpMock.expectOne(`${apiUrl}/1`);

    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(veiculoRequestMock);

    req.flush(veiculoMock);
  });
  it('should delete a vehicle', () => {
    service.excluir(1).subscribe(response => {
      expect(response).toBeNull();
    });

    const req = httpMock.expectOne(`${apiUrl}/1`);

    expect(req.request.method).toBe('DELETE');

    req.flush(null);
  });
  it('should handle error when registering a vehicle', () => {
  service.cadastrar(veiculoRequestMock).subscribe({
    next: () => {
      throw new Error('should have failed');
    },
    error: (error: HttpErrorResponse) => {
      expect(error.status).toBe(400);
    }
  });

  const req = httpMock.expectOne(apiUrl);

  expect(req.request.method).toBe('POST');

  req.flush(
    { mensagem: 'Dados inválidos' },
    { status: 400, statusText: 'Bad Request' }
    );
  });
});