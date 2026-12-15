import { Component, inject, signal } from '@angular/core';
import {
  RouterOutlet,
  RouterLink,
  RouterLinkActive
} from '@angular/router';
import { Auth } from './features/auth/services/auth';

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('sistema-aluguel-carros-frontend');

  private readonly auth = inject(Auth);

  logout(): void {
    this.auth.logout();
  }

  protected readonly autenticado = this.auth.autenticado;
}