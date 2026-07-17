import { beforeEach, describe, expect, it, vi } from "vitest";
import { criarPartida } from "@/app/lib/partida";
import {
  carregarPartida,
  limparPartida,
  salvarPartida,
} from "@/app/lib/partida-storage";

function criarLocalStorageFalso() {
  const dados = new Map<string, string>();
  return {
    getItem: (chave: string) => dados.get(chave) ?? null,
    setItem: (chave: string, valor: string) => void dados.set(chave, valor),
    removeItem: (chave: string) => void dados.delete(chave),
  };
}

describe("partida-storage", () => {
  beforeEach(() => {
    vi.stubGlobal("localStorage", criarLocalStorageFalso());
  });

  it("salva e recarrega uma partida", () => {
    const partida = criarPartida({ quantidadeDuplas: 2, totalRodadas: 6 });
    salvarPartida(partida);
    expect(carregarPartida()).toEqual(partida);
  });

  it("retorna null quando não há nada salvo", () => {
    expect(carregarPartida()).toBeNull();
  });

  it("descarta JSON inválido sem quebrar", () => {
    localStorage.setItem("eu-duvido:partida-duplas", "{isso não é json");
    expect(carregarPartida()).toBeNull();
  });

  it("descarta objeto com formato incompatível", () => {
    localStorage.setItem(
      "eu-duvido:partida-duplas",
      JSON.stringify({ qualquer: "coisa" })
    );
    expect(carregarPartida()).toBeNull();
  });

  it("limpa a partida salva", () => {
    salvarPartida(criarPartida({ quantidadeDuplas: 2, totalRodadas: 6 }));
    limparPartida();
    expect(carregarPartida()).toBeNull();
  });

  it("é seguro fora do browser (localStorage indefinido)", () => {
    vi.stubGlobal("localStorage", undefined);
    const partida = criarPartida({ quantidadeDuplas: 2, totalRodadas: 6 });
    expect(carregarPartida()).toBeNull();
    expect(() => salvarPartida(partida)).not.toThrow();
    expect(() => limparPartida()).not.toThrow();
  });
});
