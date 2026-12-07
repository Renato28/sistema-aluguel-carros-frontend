import {
   ChangeDetectorRef,
   Component,
   OnInit 
  } from '@angular/core';
import { CommonModule } from '@angular/common';
import { 
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators } from '@angular/forms';

import { ActivatedRoute, Router } from '@angular/router';  

import { Categoria } from '../../../categorias/models/categoria';
import { CategoriaService } from '../../../categorias/services/categoria';
import { VeiculoService } from '../../services/veiculo';


@Component({
  imports: [CommonModule, ReactiveFormsModule],
  selector: 'app-edicao-veiculo',
  styleUrl: './edicao-veiculo.scss',
  templateUrl: './edicao-veiculo.html',
})
export class EdicaoVeiculo implements OnInit {

  formulario!: FormGroup;

  categorias: Categoria[] = [];

  carregando = false;
  carregandoCategorias = false;
  atualizando = false;

  erro = '';
  sucesso = '';

  idVeiculo!: number;

  ngOnInit(): void {
    this.criarFormulario();

    this.idVeiculo = Number(this.route.snapshot.paramMap.get('id'));

    if (!this.idVeiculo || this.idVeiculo <= 0) {
      this.erro = 'ID do veiculo inválido';
      return;
    }

    this.listarCategoriasAtivas();
    this.carregarVeiculo();
  }

  campoInvalido(nomeCampo: string): boolean {
    const campo = this.formulario.get(nomeCampo);

    return !!campo && campo.invalid && campo.touched;
  }

  cancelar(): void {
    this.router.navigate(['/veiculos']);
  }

  private carregarVeiculo(): void {
    this.carregando = true;
    this.erro = '';

    this.veiculoService.buscarPorId(this.idVeiculo).subscribe({
      next: (veiculo) => {
        this.formulario.patchValue({
          categoriaId: veiculo.categoriaId,
          marca: veiculo.marca,
          modelo: veiculo.modelo,
          anoFabricacao: veiculo.anoFabricacao,
          placa: veiculo.placa,
          cor: veiculo.cor,
          quilometragem: veiculo.quilometragem,
          valorDiaria: veiculo.valorDiaria
        });

        this.carregando = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.erro = 'Não foi possével carregar os dados do veículo';
        this.carregando = false;
        this.cdr.markForCheck();
      }
    })
  }

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private categoriaService: CategoriaService,
    private veiculoService: VeiculoService,
    private cdr: ChangeDetectorRef
  ){}

  private criarFormulario(): void {
    this.formulario = this.fb.group({
      categoriaId: ['', Validators.required],
      marca: ['', [Validators.required, Validators.maxLength(100)]],
      modelo: ['', [Validators.required, Validators.maxLength(100)]],
      anoFabricacao: ['', [Validators.required, Validators.min(1900)]],
      placa: ['', [Validators.required, Validators.maxLength(10)]],
      cor: ['', Validators.maxLength(50)],
      quilometragem: ['', [Validators.required, Validators.min(0)]],
      valorDiaria: ['', [Validators.required, Validators.min(0.01)]]
    })
  }

  atualizar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    this.atualizando = true;
    this.erro = '';
    this.sucesso = '';

    const dados = this.formulario.getRawValue();

    const request = {
      categoriaId: Number(dados.categoriaId),
      marca: dados.marca.trim(),
      modelo: dados.modelo.trim(),
      anoFabricacao: Number(dados.anoFabricacao),
      placa: dados.placa.trim(),
      cor: dados.cor?.trim() || null,
      quilometragem: Number(dados.quilometragem),
      valorDiaria: Number(dados.valorDiaria)
    };

    this.veiculoService.atualizar(this.idVeiculo, request).subscribe({
      next: () => {
        this.sucesso = 'Veiculo atualizado com sucesso!';
        this.atualizando = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.erro = error.status == 403
          ? 'Você não tem permissão para atualizar este veículo.'
          : 'Não foi possivel atualizar o veículo';

        this.atualizando = false;
        this.cdr.markForCheck();  
      }
    })
  }

  private listarCategoriasAtivas(): void {
  this.carregandoCategorias = true;

  this.categoriaService.listarTodas().subscribe({
    next: (categorias) => {
      this.categorias = categorias.filter(
        categoria => categoria.ativa
      );

      this.carregandoCategorias = false;
      this.cdr.markForCheck();
    },
    error: () => {
      this.erro = 'Não foi possível carregar as categorias.';
      this.carregandoCategorias = false;
      this.cdr.markForCheck();
    }
  });
 }
}
