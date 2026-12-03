
import { Routes } from '@angular/router';
import { Login } from './features/auth/pages/login/login';
import { ListaCategorias } from './features/categorias/pages/lista-categorias/lista-categorias';
import { authGuard } from './core/guards/auth-guard';

export const routes: Routes = [
  {
    path: '',
    component: Login
  },
  {
    path: 'categorias',
    component: ListaCategorias,
    canActivate: [authGuard]
  }
];
