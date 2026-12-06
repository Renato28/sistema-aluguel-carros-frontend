export interface VeiculoRequest {
    categoriaId: number;
    marca: string;
    modelo: string;
    anoFabricacao: number;
    placa: string;
    cor: string | null;
    quilometragem: number;
    valorDiaria: number;
}