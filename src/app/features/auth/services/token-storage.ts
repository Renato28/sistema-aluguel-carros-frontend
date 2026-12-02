import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class TokenStorage {

  private readonly tokenKey = 'auth_token';

  salvarToken(token: string): void {
    localStorage.setItem(this.tokenKey, token);
  }

  obterToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  removerToken(): void {
    localStorage.removeItem(this.tokenKey);
  }
}