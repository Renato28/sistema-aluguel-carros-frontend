import { Injectable, inject, signal } from '@angular/core';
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

export interface CadastroClienteRequest {
  nome: string;
  cpf: string;
  email: string;
  senha: string;
  telefone?: string;
  dataNascimento?: string;
}

export interface MensagemResponse {
  mensagem: string;
}

export interface RecuperacaoSenhaRequest {
  email: string;
}

export interface RedefinirSenhaRequest {
  token: string;
  novaSenha: string;
}

@Injectable({
  providedIn: 'root'
})
export class Auth {

  private readonly apiUrl = 'http://localhost:8080/api/auth';

  private readonly tokenStorage = inject(TokenStorage);

  private readonly autenticadoSignal = signal(
  !!this.tokenStorage.obterToken()
  );

  readonly autenticado = this.autenticadoSignal.asReadonly();

  constructor(
    private http: HttpClient,
    private router: Router,
  ) {}

  login(request: LoginRequest): Observable<LoginResponse> {

    this.tokenStorage.removerToken();
    this.autenticadoSignal.set(false);

    return this.http.post<LoginResponse>(

      `${this.apiUrl}/login`,
      request
    ).pipe(
      tap(response => {
        this.tokenStorage.salvarToken(response.token);
        this.autenticadoSignal.set(true);
      })
    );
  }

  cadastrarCliente(request: CadastroClienteRequest): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/cadastro`, request);
  }

  recuperarSenha(request: RecuperacaoSenhaRequest): Observable<MensagemResponse> {
    return this.http.post<MensagemResponse>(`${this.apiUrl}/recuperar-senha`, request);
  }

  redefinirSenha(request: RedefinirSenhaRequest): Observable<MensagemResponse> {
    return this.http.post<MensagemResponse>(`${this.apiUrl}/redefinir-senha`, request);
  }

  logout(): void {
    this.tokenStorage.removerToken();
    this.autenticadoSignal.set(false);
    this.router.navigate(['/']);
  }
}