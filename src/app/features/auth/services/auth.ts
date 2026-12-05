import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { TokenStorage } from './token-storage';
import { Router } from '@angular/router';

export interface LoginRequest {
  email: string;
  senha: string;
}

export interface LoginResponse {
  token: string;
  tipo: string;
  expiresIn: number;
}

@Injectable({
  providedIn: 'root'
})
export class Auth {

  private readonly apiUrl = 'http://localhost:8080/api/auth';

  constructor(
    private http: HttpClient,
    private tokenStorage: TokenStorage,
    private router: Router
  ) {}

  login(request: LoginRequest): Observable<LoginResponse> {

    this.tokenStorage.removerToken();

    return this.http.post<LoginResponse>(

      `${this.apiUrl}/login`,
      request
    ).pipe(
      tap(response => {
        this.tokenStorage.salvarToken(response.token);
      })
    );
  }

  logout(): void {
    this.tokenStorage.removerToken();
    this.router.navigate(['/']);
  }
}