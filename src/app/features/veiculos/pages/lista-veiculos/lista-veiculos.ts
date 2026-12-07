import {
  ChangeDetectorRef,
  Component,
  OnInit
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { Veiculo } from '../../models/veiculo';
import { VeiculoService } from '../../services/veiculo';
import { Autorizacao } from '../../../auth/services/autorizacao';
import { HttpErrorResponse } from '@angular/common/http';
import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { RouterLink } from '@angular/router';
registerLocaleData(localePt, 'pt-BR');

@Component({
  imports: [CommonModule, RouterLink],
  selector: 'app-lista-veiculos',
  styleUrl: './lista-veiculos.scss',
  templateUrl: './lista-veiculos.html',
})
export class ListaVeiculos implements OnInit {

  veiculos: Veiculo[] = [];
  carregando = false;
  erro = '';

  constructor(
    private veiculoService: VeiculoService,
    private autorizacao: Autorizacao,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.listarVeiculos();
  }

  podeGerenciarVeiculos(): boolean {
    return this.autorizacao.podeGerenciarVeiculos();
  }

  listarVeiculos(): void {
    this.carregando = true;
    this.erro = '';

    this.veiculoService.listarTodos().subscribe({
      next: (veiculos) => {
        this.veiculos = veiculos;
        this.carregando = false;
        this.cdr.markForCheck();
      },
      error: (error: HttpErrorResponse) => {
        if (error.status === 403) {
          this.erro = 'Você não tem permissão para visualizar os veículos.';
        } else {
          this.erro = 'Não foi possível carregar os veículos.';
        }

        this.carregando = false;
        this.cdr.markForCheck();
      }
    });
  }
}

