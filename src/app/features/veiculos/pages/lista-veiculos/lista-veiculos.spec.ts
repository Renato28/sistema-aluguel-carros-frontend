
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { ListaVeiculos } from './lista-veiculos';
import { VeiculoService } from '../../services/veiculo';
import { Autorizacao } from '../../../auth/services/autorizacao';
import { Veiculo } from '../../models/veiculo';
import { provideRouter } from '@angular/router';

describe('ListaVeiculos', () => {
  let component: ListaVeiculos;
  let fixture: ComponentFixture<ListaVeiculos>;

  let veiculoServiceMock: {
    listarTodos: ReturnType<typeof vi.fn>;
  };

  let autorizacaoMock: {
    podeGerenciarVeiculos: ReturnType<typeof vi.fn>;
  };

  const veiculoMock: Veiculo = {
    id: 1,
    categoriaId: 1,
    categoriaNome: 'SUV',
    marca: 'Toyota',
    modelo: 'Corolla Cross',
    anoFabricacao: 2025,
    placa: 'ABC1D23',
    cor: 'Prata',
    quilometragem: 10000,
    valorDiaria: 250,
    status: 'DISPONIVEL'
  };

  beforeEach(async () => {
    veiculoServiceMock = {
      listarTodos: vi.fn().mockReturnValue(of([veiculoMock]))
    };

    autorizacaoMock = {
      podeGerenciarVeiculos: vi.fn().mockReturnValue(true)
    };

    await TestBed.configureTestingModule({
      imports: [ListaVeiculos],
      providers: [
        provideRouter([]),
        {
          provide: VeiculoService,
          useValue: veiculoServiceMock
        },
        {
          provide: Autorizacao,
          useValue: autorizacaoMock
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ListaVeiculos);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
  it('should load vehicles on initialization', () => {
  fixture.detectChanges();

  expect(veiculoServiceMock.listarTodos).toHaveBeenCalled();
  expect(component.veiculos).toEqual([veiculoMock]);
  expect(component.carregando).toBe(false);
  expect(component.erro).toBe('');
  });
  it('should display empty list when there are no vehicles', () => {
  veiculoServiceMock.listarTodos.mockReturnValue(of([]));

  fixture.detectChanges();

  expect(component.veiculos).toEqual([]);
  expect(component.carregando).toBe(false);

  expect(fixture.nativeElement.textContent)
    .toContain('Nenhum veículo cadastrado.');
  });
  it('should handle error when loading vehicles', () => {
  veiculoServiceMock.listarTodos.mockReturnValue(
    throwError(() => new HttpErrorResponse({
      status: 500,
      statusText: 'Internal Server Error'
    }))
  );

  fixture.detectChanges();

  expect(component.veiculos).toEqual([]);
  expect(component.carregando).toBe(false);
  expect(component.erro).toBe('Não foi possível carregar os veículos.');

  expect(fixture.nativeElement.textContent)
    .toContain('Não foi possível carregar os veículos.');
  });
  it('should display permission error when loading vehicles returns 403', () => {
  veiculoServiceMock.listarTodos.mockReturnValue(
    throwError(() => new HttpErrorResponse({
      status: 403,
      statusText: 'Forbidden'
    }))
  );

  fixture.detectChanges();

  expect(component.erro)
    .toBe('Você não tem permissão para visualizar os veículos.');

  expect(component.carregando).toBe(false);

  expect(fixture.nativeElement.textContent)
    .toContain('Você não tem permissão para visualizar os veículos.');
  });
  it('should allow vehicle management for ADMIN and ATENDENTE', () => {
  autorizacaoMock.podeGerenciarVeiculos.mockReturnValue(true);

  expect(component.podeGerenciarVeiculos()).toBe(true);
  expect(autorizacaoMock.podeGerenciarVeiculos).toHaveBeenCalled();
  });

it('should not allow vehicle management for CLIENTE', () => {
  autorizacaoMock.podeGerenciarVeiculos.mockReturnValue(false);

  expect(component.podeGerenciarVeiculos()).toBe(false);
  expect(autorizacaoMock.podeGerenciarVeiculos).toHaveBeenCalled();
  });
  it('should display register button when user can manage vehicles', () => {
  autorizacaoMock.podeGerenciarVeiculos.mockReturnValue(true);

  fixture.detectChanges();

  expect(fixture.nativeElement.textContent)
    .toContain('Cadastrar veículo');
});

it('should not display register button when user cannot manage vehicles', () => {
  autorizacaoMock.podeGerenciarVeiculos.mockReturnValue(false);

  fixture.detectChanges();

  expect(fixture.nativeElement.textContent)
    .not.toContain('Cadastrar veículo');
  });
});
