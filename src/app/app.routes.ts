
import { Routes } from '@angular/router';
import { ListaCategorias } from './features/categorias/pages/lista-categorias/lista-categorias';
import { authGuard } from './core/guards/auth-guard';
import { CadastroVeiculo } from './features/veiculos/pages/cadastro-veiculo/cadastro-veiculo';
import { ListaVeiculos } from './features/veiculos/pages/lista-veiculos/lista-veiculos';
import { EdicaoVeiculo } from './features/veiculos/pages/edicao-veiculo/edicao-veiculo';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/auth/pages/login/login')
        .then(m => m.Login)
  },
  {
    path: 'cadastro',
    loadComponent: () =>
      import('./features/auth/pages/cadastro/cadastro')
        .then(m => m.Cadastro)
  },
  {
    path: 'recuperar-senha',
    loadComponent: () =>
      import('./features/auth/pages/recuperar-senha/recuperar-senha')
        .then(m => m.RecuperarSenha)
  },
  {
    path: 'redefinir-senha',
    loadComponent: () =>
      import('./features/auth/pages/redefinir-senha/redefinir-senha')
        .then(m => m.RedefinirSenha)
  },
  {
    path: 'categorias',
    loadComponent: () =>
      import('./features/categorias/pages/lista-categorias/lista-categorias')
        .then(m => m.ListaCategorias),
        canActivate: [authGuard]
},
{
    path: 'veiculos/novo',
    loadComponent: () =>
      import('./features/veiculos/pages/cadastro-veiculo/cadastro-veiculo')
        .then(m => m.CadastroVeiculo),
        canActivate: [authGuard]
},
{
    path: 'veiculos/editar/:id',
    loadComponent: () =>
      import('./features/veiculos/pages/edicao-veiculo/edicao-veiculo')
        .then(m => m.EdicaoVeiculo),
        canActivate: [authGuard]
},
{
    path: 'veiculos',
    loadComponent: () =>
      import('./features/veiculos/pages/lista-veiculos/lista-veiculos')
        .then(m => m.ListaVeiculos),
        canActivate: [authGuard]
}
]