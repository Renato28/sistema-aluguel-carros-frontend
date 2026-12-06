import { Injectable } from '@angular/core';
import { TokenStorage } from './token-storage';

export type PerfilUsuario = 'ADMIN' | 'ATENDENTE' | 'CLIENTE';

interface JwtPayload {
  sub: string;
  perfil: PerfilUsuario;
  exp: number;
}

@Injectable({
  providedIn: 'root'
})
export class Autorizacao {

  constructor(private tokenStorage: TokenStorage) {}

  obterPerfil(): PerfilUsuario | null {
  const token = this.tokenStorage.obterToken();

  if (!token) {
    return null;
  }

  try {
    const payload = token.split('.')[1];

    if (!payload) {
      return null;
    }

    const payloadBase64 = payload
      .replace(/-/g, '+')
      .replace(/_/g, '/')
      .padEnd(Math.ceil(payload.length / 4) * 4, '=');

    const dados = JSON.parse(atob(payloadBase64)) as JwtPayload;

    const perfisValidos: PerfilUsuario[] = [
      'ADMIN',
      'ATENDENTE',
      'CLIENTE'
    ];

    if (
      !perfisValidos.includes(dados.perfil) ||
      !Number.isFinite(dados.exp) ||
      dados.exp * 1000 <= Date.now()
    ) {
      return null;
    }

    return dados.perfil;

  } catch {
    return null;
  }
}

  podeGerenciarVeiculos(): boolean {
    const perfil = this.obterPerfil();

    return perfil === 'ADMIN' || perfil === 'ATENDENTE';
  }
}