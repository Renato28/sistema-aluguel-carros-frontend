import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Categoria } from '../../../categorias/models/categoria';
import { CategoriaService } from '../../../categorias/services/categoria';
import { VeiculoService } from '../../services/veiculo';
import { Router } from '@angular/router';


@Component({
  imports: [
    CommonModule,
     ReactiveFormsModule,
    ],
  selector: 'app-cadastro-veiculo',
  styleUrl: './cadastro-veiculo.scss',
  templateUrl: './cadastro-veiculo.html',
})
export class CadastroVeiculo implements OnInit {

  categorias: Categoria[] = [];
  carregandoCategorias = false;
  erroCategorias = '';
  mensagemSucesso = '';
  mensagemErro = '';
  cadastrando = false;
  formulario!: FormGroup;

  constructor(
    private categoriaService: CategoriaService,
    private veiculoService: VeiculoService,
    private fb: FormBuilder,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    this.formulario = this.fb.group({
    categoriaId: [null as number | null, Validators.required],
    marca: ['', [Validators.required, Validators.maxLength(100)]],
    modelo: ['', [Validators.required, Validators.maxLength(100)]],
    anoFabricacao: [null as number | null, [Validators.required, Validators.min(1900)]],
    placa: ['', [Validators.required, Validators.maxLength(10)]],
    cor: ['', Validators.maxLength(50)],
    quilometragem: [null as number | null, [Validators.required, Validators.min(0)]],
    valorDiaria: [null as number | null, [Validators.required, Validators.min(0.01)]]
  });

  }

  ngOnInit(): void {
    this.listarCategoriasAtivas();
  }

  cancelar(): void {
    this.router.navigate(['/veiculos']);
  }

  cadastrar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    this.cadastrando = true;
    this.mensagemErro = '';
    this.mensagemSucesso = '';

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

    this.veiculoService.cadastrar(request).subscribe({
      next: () => {
        this.mensagemSucesso = 'Veículo cadastrado com sucesso!';
        this.cadastrando = false;
        this.formulario.reset();
        this.cdr.markForCheck();
      },
      error: (erro) => {
        this.mensagemErro = 'Não foi possível cadastrar o veículo.';
        this.cadastrando = false;
        console.error('Erro ao cadastrar veículo:', erro);
        this.cdr.markForCheck();
      }
    });
  }

  campoInvalido(nomeCampo: string): boolean {
      const campo = this.formulario.get(nomeCampo);

      return !!campo && campo.invalid && campo.touched;
  }

  private listarCategoriasAtivas(): void {
    this.carregandoCategorias = true;
     this.erroCategorias = '';
    this.categoriaService.listarTodas().subscribe({
      next: (categorias) => {
        this.categorias = categorias.filter(
          categoria => categoria.ativa
        );

        this.carregandoCategorias = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.erroCategorias = 'Não foi possível carregar as categorias.';
        this.carregandoCategorias = false;
        this.cdr.markForCheck();
      }
    });
  }
}
