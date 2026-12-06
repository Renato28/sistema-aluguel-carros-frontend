export type StatusVeiculo =
  | 'DISPONIVEL'
  | 'RESERVADO'
  | 'ALUGADO'
  | 'MANUTENCAO'
  | 'INATIVO';

export interface Veiculo {
  id: number;
  categoriaId: number;
  categoriaNome: string;
  marca: string;
  modelo: string;
  anoFabricacao: number;
  placa: string;
  cor: string | null;
  quilometragem: number;
  valorDiaria: number;
  status: StatusVeiculo;
}