import { describe, expect, it } from "vitest";
import { sortearTemaExcluindo, temaPorId, temas } from "@/app/data/temas";

describe("sortearTemaExcluindo", () => {
  it("nunca sorteia um tema da lista de usados", () => {
    const usados = temas.slice(0, temas.length - 1).map((t) => t.id);
    const restante = temas[temas.length - 1];
    for (let i = 0; i < 20; i++) {
      expect(sortearTemaExcluindo(usados).id).toBe(restante.id);
    }
  });

  it("volta a sortear do banco inteiro quando todos foram usados", () => {
    const todos = temas.map((t) => t.id);
    const sorteado = sortearTemaExcluindo(todos);
    expect(temas.some((t) => t.id === sorteado.id)).toBe(true);
  });
});

describe("temaPorId", () => {
  it("retorna null para id null", () => {
    expect(temaPorId(null)).toBeNull();
  });

  it("encontra um tema existente", () => {
    expect(temaPorId(1)?.categoria).toBe("Heróis");
  });

  it("retorna null para id inexistente", () => {
    expect(temaPorId(99999)).toBeNull();
  });
});
