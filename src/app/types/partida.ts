export interface ConfigPartida {
  quantidadeDuplas: number;
  totalRodadas: number;
}

export type EtapaDuplas = "rodada" | "tema" | "timer" | "pontuacao" | "placar";

export interface PartidaDuplas {
  config: ConfigPartida;
  rodadaAtual: number; // 1-based
  pontos: number[]; // índice = dupla − 1
  temasUsados: number[]; // ids já sorteados na partida
  temaAtualId: number | null;
  etapa: EtapaDuplas;
}

export const LIMITES = {
  duplas: { min: 2, max: 8, padrao: 2 },
  rodadas: { min: 1, max: 30, padrao: 6 },
} as const;

export const DURACAO_TIMER_SEGUNDOS = 30;
