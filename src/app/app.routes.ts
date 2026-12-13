
import { Routes } from '@angular/router';
import { Login } from './features/auth/pages/login/login';
import { ListaCategorias } from './features/categorias/pages/lista-categorias/lista-categorias';
import { authGuard } from './core/guards/auth-guard';
import { CadastroVeiculo } from './features/veiculos/pages/cadastro-veiculo/cadastro-veiculo';
import { ListaVeiculos } from './features/veiculos/pages/lista-veiculos/lista-veiculos';
import { EdicaoVeiculo } from './features/veiculos/pages/edicao-veiculo/edicao-veiculo';
import { RecuperarSenha } from './features/auth/pages/recuperar-senha/recuperar-senha';
import { RedefinirSenha } from './features/auth/pages/redefinir-senha/redefinir-senha';
import { Cadastro } from './features/auth/pages/cadastro/cadastro';

export const routes: Routes = [
  {
    path: '',
    component: Login
  },
  {
  path: 'cadastro',
  component: Cadastro
  },
  {
  path: 'recuperar-senha',
  component: RecuperarSenha
  },
  {
  path: 'redefinir-senha',
  component: RedefinirSenha
  },
  {
    path: 'categorias',
    component: ListaCategorias,
    canActivate: [authGuard]
  },
  {
    path: 'veiculos/novo',
    component: CadastroVeiculo,
    canActivate: [authGuard]
  },
  {
    path: 'veiculos/editar/:id',
    component: EdicaoVeiculo,
    canActivate: [authGuard]
  },
  {
    path: 'veiculos',
    component: ListaVeiculos,
    canActivate: [authGuard]
  },
];
