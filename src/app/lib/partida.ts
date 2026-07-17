import { ConfigPartida, LIMITES, PartidaDuplas } from "@/app/types/partida";

function limitar(valor: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Math.round(valor)));
}

export function validarConfig(config: ConfigPartida): ConfigPartida {
  return {
    quantidadeDuplas: limitar(
      config.quantidadeDuplas,
      LIMITES.duplas.min,
      LIMITES.duplas.max
    ),
    totalRodadas: limitar(
      config.totalRodadas,
      LIMITES.rodadas.min,
      LIMITES.rodadas.max
    ),
  };
}

export function criarPartida(
  config: ConfigPartida,
  temasUsados: number[] = []
): PartidaDuplas {
  const configValida = validarConfig(config);
  return {
    config: configValida,
    rodadaAtual: 1,
    pontos: Array(configValida.quantidadeDuplas).fill(0),
    temasUsados: [...temasUsados],
    temaAtualId: null,
    etapa: "rodada",
  };
}

export function duplaDaVez(partida: PartidaDuplas): number {
  return ((partida.rodadaAtual - 1) % partida.config.quantidadeDuplas) + 1;
}

export function vencedoras(partida: PartidaDuplas): number[] {
  const maior = Math.max(...partida.pontos);
  return partida.pontos
    .map((pontos, indice) => ({ pontos, dupla: indice + 1 }))
    .filter((d) => d.pontos === maior)
    .map((d) => d.dupla);
}
