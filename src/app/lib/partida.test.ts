import { describe, expect, it } from "vitest";
import {
  criarPartida,
  duplaDaVez,
  validarConfig,
  vencedoras,
  revelarTema,
  iniciarTimer,
  fimDoTempo,
  marcarPonto,
} from "@/app/lib/partida";
import { temas } from "@/app/data/temas";

describe("validarConfig", () => {
  it("mantém valores dentro dos limites", () => {
    expect(validarConfig({ quantidadeDuplas: 3, totalRodadas: 10 })).toEqual({
      quantidadeDuplas: 3,
      totalRodadas: 10,
    });
  });

  it("corrige valores fora dos limites", () => {
    expect(validarConfig({ quantidadeDuplas: 1, totalRodadas: 99 })).toEqual({
      quantidadeDuplas: 2,
      totalRodadas: 30,
    });
  });
});

describe("criarPartida", () => {
  it("começa na rodada 1, etapa rodada, com pontos zerados", () => {
    const partida = criarPartida({ quantidadeDuplas: 3, totalRodadas: 6 });
    expect(partida.rodadaAtual).toBe(1);
    expect(partida.etapa).toBe("rodada");
    expect(partida.pontos).toEqual([0, 0, 0]);
    expect(partida.temaAtualId).toBeNull();
    expect(partida.temasUsados).toEqual([]);
  });

  it("preserva temas usados de uma partida anterior", () => {
    const partida = criarPartida({ quantidadeDuplas: 2, totalRodadas: 6 }, [1, 2, 3]);
    expect(partida.temasUsados).toEqual([1, 2, 3]);
  });
});

describe("duplaDaVez", () => {
  it("rotaciona circularmente entre as duplas", () => {
    const partida = criarPartida({ quantidadeDuplas: 3, totalRodadas: 9 });
    expect(duplaDaVez(partida)).toBe(1);
    expect(duplaDaVez({ ...partida, rodadaAtual: 2 })).toBe(2);
    expect(duplaDaVez({ ...partida, rodadaAtual: 3 })).toBe(3);
    expect(duplaDaVez({ ...partida, rodadaAtual: 4 })).toBe(1);
  });
});

describe("vencedoras", () => {
  it("aponta a dupla com mais pontos", () => {
    const partida = {
      ...criarPartida({ quantidadeDuplas: 3, totalRodadas: 3 }),
      pontos: [1, 2, 0],
    };
    expect(vencedoras(partida)).toEqual([2]);
  });

  it("aponta todas as duplas empatadas na maior pontuação", () => {
    const partida = {
      ...criarPartida({ quantidadeDuplas: 3, totalRodadas: 4 }),
      pontos: [2, 2, 0],
    };
    expect(vencedoras(partida)).toEqual([1, 2]);
  });
});

describe("revelarTema", () => {
  it("sorteia um tema inédito e vai para a etapa tema", () => {
    const partida = revelarTema(criarPartida({ quantidadeDuplas: 2, totalRodadas: 2 }));
    expect(partida.etapa).toBe("tema");
    expect(partida.temaAtualId).not.toBeNull();
    expect(partida.temasUsados).toEqual([partida.temaAtualId]);
  });

  it("zera a lista de usados quando o banco esgota", () => {
    const base = criarPartida({ quantidadeDuplas: 2, totalRodadas: 2 });
    const esgotada = { ...base, temasUsados: temas.map((t) => t.id) };
    const partida = revelarTema(esgotada);
    expect(partida.temasUsados).toEqual([partida.temaAtualId]);
  });
});

describe("iniciarTimer / fimDoTempo", () => {
  it("avança tema → timer → pontuacao", () => {
    let partida = revelarTema(criarPartida({ quantidadeDuplas: 2, totalRodadas: 2 }));
    partida = iniciarTimer(partida);
    expect(partida.etapa).toBe("timer");
    partida = fimDoTempo(partida);
    expect(partida.etapa).toBe("pontuacao");
  });
});

describe("marcarPonto", () => {
  it("soma 1 ponto à dupla marcada e volta para a próxima rodada", () => {
    const base = criarPartida({ quantidadeDuplas: 2, totalRodadas: 2 });
    const partida = marcarPonto({ ...base, etapa: "pontuacao" }, 2);
    expect(partida.pontos).toEqual([0, 1]);
    expect(partida.rodadaAtual).toBe(2);
    expect(partida.etapa).toBe("rodada");
    expect(partida.temaAtualId).toBeNull();
  });

  it("na última rodada vai para o placar", () => {
    const base = criarPartida({ quantidadeDuplas: 2, totalRodadas: 1 });
    const partida = marcarPonto({ ...base, etapa: "pontuacao" }, 1);
    expect(partida.etapa).toBe("placar");
    expect(partida.pontos).toEqual([1, 0]);
  });
});
