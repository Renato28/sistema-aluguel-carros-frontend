import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Categoria } from '../../models/categoria';
import { CategoriaService } from '../../services/categoria';

@Component({
  selector: 'app-lista-categorias',
  imports: [],
  templateUrl: './lista-categorias.html',
  styleUrl: './lista-categorias.scss',
})
export class ListaCategorias implements OnInit {

  categorias: Categoria[] = [];
  carregando = false;
  erro = '';

  constructor(
  private categoriaService: CategoriaService,
  private cdr: ChangeDetectorRef
) {}

  ngOnInit(): void {
    this.listarCategorias();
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