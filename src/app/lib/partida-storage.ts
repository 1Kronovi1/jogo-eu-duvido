import { EtapaDuplas, PartidaDuplas } from "@/app/types/partida";

const CHAVE = "eu-duvido:partida-duplas";

const ETAPAS: EtapaDuplas[] = ["rodada", "tema", "timer", "pontuacao", "placar"];

function ehPartidaValida(valor: unknown): valor is PartidaDuplas {
  if (typeof valor !== "object" || valor === null) return false;
  const p = valor as Record<string, unknown>;
  const config = p.config as Record<string, unknown> | null | undefined;
  return (
    typeof config === "object" &&
    config !== null &&
    typeof config.quantidadeDuplas === "number" &&
    typeof config.totalRodadas === "number" &&
    typeof p.rodadaAtual === "number" &&
    Array.isArray(p.pontos) &&
    p.pontos.every((x) => typeof x === "number") &&
    Array.isArray(p.temasUsados) &&
    p.temasUsados.every((x) => typeof x === "number") &&
    (p.temaAtualId === null || typeof p.temaAtualId === "number") &&
    typeof p.etapa === "string" &&
    (ETAPAS as string[]).includes(p.etapa)
  );
}

export function carregarPartida(): PartidaDuplas | null {
  if (typeof localStorage === "undefined") return null;
  try {
    const bruto = localStorage.getItem(CHAVE);
    if (!bruto) return null;
    const valor: unknown = JSON.parse(bruto);
    return ehPartidaValida(valor) ? valor : null;
  } catch {
    return null;
  }
}

export function salvarPartida(partida: PartidaDuplas): void {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(CHAVE, JSON.stringify(partida));
  } catch {
    // armazenamento cheio ou bloqueado: a partida segue só em memória
  }
}

export function limparPartida(): void {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.removeItem(CHAVE);
  } catch {
    // sem acesso ao armazenamento: nada a limpar
  }
}
