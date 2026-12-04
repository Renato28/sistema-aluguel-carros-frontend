import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Categoria } from '../../models/categoria';
import { CategoriaService } from '../../services/categoria';
import { FormsModule, NgForm  } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { CategoriaRequest } from '../../models/categoria-request';

@Component({
  selector: 'app-lista-categorias',
  imports: [FormsModule],
  templateUrl: './lista-categorias.html',
  styleUrl: './lista-categorias.scss',
})
export class ListaCategorias implements OnInit {

  categorias: Categoria[] = [];
  carregando = false;
  erro = '';
  mostrarFormulario = false;
  nome = '';
  descricao = '';
  salvando = false;
  mensagemSucesso = '';
  erroFormulario = '';

  constructor(
  private categoriaService: CategoriaService,
  private cdr: ChangeDetectorRef
) {}

  ngOnInit(): void {
    this.listarCategorias();
  }

  cadastrar(form: NgForm): void {
  this.erroFormulario = '';
  this.mensagemSucesso = '';

  if (!this.nome.trim()) {
    this.erroFormulario = 'O nome da categoria é obrigatório.';
    return;
  }

  const request: CategoriaRequest = {
    nome: this.nome.trim(),
    descricao: this.descricao.trim()
  };

  this.salvando = true;

  this.categoriaService.cadastrar(request).subscribe({
    next: () => {
      this.mensagemSucesso = 'Categoria cadastrada com sucesso.';
      this.nome = '';
      this.descricao = '';
      this.mostrarFormulario = false;
      form.resetForm();
      this.salvando = false;

      this.listarCategorias();
      this.cdr.markForCheck();
    },
    error: (error: HttpErrorResponse) => {
      if (error.status === 409) {
        this.erroFormulario = error.error?.mensagem;
      } else if (error.status === 400) {
        this.erroFormulario =
          error.error?.erros?.nome ??
          error.error?.mensagem ??
          'Verifique os dados informados.';
      } else if (error.status === 403) {
        this.erroFormulario = 'Você não tem permissão para cadastrar categorias.';
      } else {
        this.erroFormulario =
          error.error?.mensagem ??
          'Não foi possível cadastrar a categoria.';
      }

      this.salvando = false;
      this.cdr.markForCheck();
    }
  });
}

  listarCategorias(): void {
    this.carregando = true;
    this.erro = '';

    this.categoriaService.listarTodas().subscribe({
      next: (categorias) => {
        this.categorias = categorias;
        this.carregando = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.erro = 'Não foi possível carregar as categorias.';
        this.carregando = false;
        this.cdr.markForCheck();
      }
    });
  }
}