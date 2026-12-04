import { Component, inject, signal } from '@angular/core';
import {
  RouterOutlet,
  RouterLink,
  RouterLinkActive
} from '@angular/router';
import { Auth } from './features/auth/services/auth';
import { TokenStorage } from './features/auth/services/token-storage';

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('sistema-aluguel-carros-frontend');
  private readonly tokenStorage = inject(TokenStorage);

  constructor(private auth: Auth) {}

  logout(): void {
    this.auth.logout();
  }

  get autenticado(): boolean {
    return !!this.tokenStorage.obterToken();
  }
}