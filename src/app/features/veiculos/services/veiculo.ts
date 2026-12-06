import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { VeiculoRequest } from '../models/veiculo-request';
import { Observable } from 'rxjs';
import { Veiculo } from '../models/veiculo';

@Injectable({
    providedIn: 'root'
})
export class VeiculoService {

    private readonly apiUrl = 'http://localhost:8080/api/veiculos';

    constructor(private http: HttpClient) {}

    cadastrar(request: VeiculoRequest): Observable<Veiculo> {
        return this.http.post<Veiculo>(this.apiUrl, request);
    }

    listarTodos(): Observable<Veiculo[]> {
        return this.http.get<Veiculo[]>(this.apiUrl);
    }

    buscarPorId(id: number): Observable<Veiculo> {
        return this.http.get<Veiculo>(`${this.apiUrl}/${id}`);
    }

    atualizar(id: number, request: VeiculoRequest): Observable<Veiculo> {
        return this.http.put<Veiculo>(`${this.apiUrl}/${id}`, request);
    }

    excluir(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}
