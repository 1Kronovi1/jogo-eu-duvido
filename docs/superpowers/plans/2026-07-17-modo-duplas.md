# Modo Duplas — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Adicionar o modo duplas ao jogo "Eu Duvido": partida com rodadas, tema direto (sem categoria), timer de 30s, marcação manual de pontos e placar final, com estado protegido em localStorage.

**Architecture:** Nova rota `/duplas` com máquina de etapas em um único objeto de estado (`PartidaDuplas`), transições implementadas como funções puras em `src/app/lib/partida.ts` (testadas com Vitest), componentes de tela burros (props + callbacks) e persistência defensiva em `localStorage`. O modo clássico (`/jogo`) não é alterado.

**Tech Stack:** Next.js 14 (App Router), TypeScript strict, Tailwind + shadcn/ui (Button existente), Vitest (novo, dev-only).

**Spec:** `docs/superpowers/specs/2026-07-17-modo-duplas-design.md`

## Global Constraints

- Diretório de trabalho: raiz do repo (`jogo-eu-duvido`). Gerenciador: **npm**.
- Alias de import: `@/*` → `./src/*` (já configurado no tsconfig; o vitest.config.ts da Task 1 replica isso).
- Todo texto de UI em PT-BR, com as strings exatas definidas nas tasks (ex.: "Mostrar tema", "Iniciar temporizador", "Conseguiu? Marque a dupla desafiada. Falhou? Marque quem duvidou.", "Jogar de novo", "Voltar ao início", "Continuar partida", "Nova partida", "Empate!").
- Limites: duplas 2–8 (padrão 2), rodadas 1–30 (padrão 6), timer fixo de 30 segundos.
- Chave de localStorage: `eu-duvido:partida-duplas`.
- **Não modificar**: `src/app/jogo/page.tsx`, `src/components/game/categoria-screen.tsx`, `src/components/game/tema-screen.tsx`, `src/components/game/timer.tsx` (o Timer é reutilizado como está).
- Nenhuma dependência de runtime nova; Vitest entra só como devDependency.
- Nomes das equipes na UI: "Dupla 1", "Dupla 2", … (1-based).
- Typecheck com `npx tsc --noEmit` (não usar `npm run lint` — ESLint não está configurado no repo e o comando abre prompt interativo).
- Commit ao final de cada task, sem push.

---

### Task 1: Infra de testes (Vitest) + sorteio sem repetição

**Files:**
- Modify: `package.json` (script `test` + devDependency vitest)
- Create: `vitest.config.ts`
- Modify: `src/app/data/temas.ts` (adicionar `sortearTemaExcluindo` e `temaPorId` ao final; não tocar no array `temas` nem em `sortearTema`)
- Test: `src/app/data/temas.test.ts`

**Interfaces:**
- Consumes: `temas: Tema[]` e `Tema { id: number; categoria: string; tema: string }` já existentes.
- Produces: `sortearTemaExcluindo(idsUsados: number[]): Tema` e `temaPorId(id: number | null): Tema | null`, exportadas de `@/app/data/temas`.

- [ ] **Step 1: Instalar dependências do projeto e o Vitest**

```bash
npm install
npm install --save-dev vitest
```

- [ ] **Step 2: Criar `vitest.config.ts`** (na raiz do repo; necessário para o alias `@/` funcionar nos testes)

```ts
import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});
```

- [ ] **Step 3: Adicionar o script de teste ao `package.json`** (dentro de `"scripts"`, após `"lint"`)

```json
    "test": "vitest run"
```

- [ ] **Step 4: Escrever os testes que falham** em `src/app/data/temas.test.ts`

```ts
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
```

- [ ] **Step 5: Rodar e ver falhar**

Run: `npm test`
Expected: FAIL — `sortearTemaExcluindo` e `temaPorId` não são exportadas.

- [ ] **Step 6: Implementar** — adicionar ao final de `src/app/data/temas.ts` (depois de `sortearTema`)

```ts
export function sortearTemaExcluindo(idsUsados: number[]): Tema {
  const disponiveis = temas.filter((t) => !idsUsados.includes(t.id));
  const banco = disponiveis.length > 0 ? disponiveis : temas;
  const index = Math.floor(Math.random() * banco.length);
  return banco[index];
}

export function temaPorId(id: number | null): Tema | null {
  if (id === null) return null;
  return temas.find((t) => t.id === id) ?? null;
}
```

- [ ] **Step 7: Rodar e ver passar**

Run: `npm test`
Expected: PASS (5 testes).

- [ ] **Step 8: Commit**

```bash
git add package.json package-lock.json vitest.config.ts src/app/data/temas.ts src/app/data/temas.test.ts
git commit -m "feat: sorteio de tema sem repeticao + infra de testes com vitest"
```

---

### Task 2: Tipos da partida + criação, rotação e vencedoras

**Files:**
- Create: `src/app/types/partida.ts`
- Create: `src/app/lib/partida.ts`
- Test: `src/app/lib/partida.test.ts`

**Interfaces:**
- Consumes: nada de tasks anteriores.
- Produces (de `@/app/types/partida`):
  - `interface ConfigPartida { quantidadeDuplas: number; totalRodadas: number }`
  - `type EtapaDuplas = "rodada" | "tema" | "timer" | "pontuacao" | "placar"`
  - `interface PartidaDuplas { config: ConfigPartida; rodadaAtual: number; pontos: number[]; temasUsados: number[]; temaAtualId: number | null; etapa: EtapaDuplas }`
  - `LIMITES` e `DURACAO_TIMER_SEGUNDOS = 30`
- Produces (de `@/app/lib/partida`):
  - `validarConfig(config: ConfigPartida): ConfigPartida`
  - `criarPartida(config: ConfigPartida, temasUsados?: number[]): PartidaDuplas`
  - `duplaDaVez(partida: PartidaDuplas): number` (1-based)
  - `vencedoras(partida: PartidaDuplas): number[]` (1-based, várias em caso de empate)

- [ ] **Step 1: Criar os tipos** em `src/app/types/partida.ts`

```ts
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
```

- [ ] **Step 2: Escrever os testes que falham** em `src/app/lib/partida.test.ts`

```ts
import { describe, expect, it } from "vitest";
import {
  criarPartida,
  duplaDaVez,
  validarConfig,
  vencedoras,
} from "@/app/lib/partida";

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
```

- [ ] **Step 3: Rodar e ver falhar**

Run: `npm test`
Expected: FAIL — módulo `@/app/lib/partida` não existe.

- [ ] **Step 4: Implementar** em `src/app/lib/partida.ts`

```ts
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
```

- [ ] **Step 5: Rodar e ver passar**

Run: `npm test`
Expected: PASS (todos os testes das Tasks 1 e 2).

- [ ] **Step 6: Commit**

```bash
git add src/app/types/partida.ts src/app/lib/partida.ts src/app/lib/partida.test.ts
git commit -m "feat: tipos da partida de duplas + criacao, rotacao e vencedoras"
```

---

### Task 3: Transições da partida (tema, timer, pontuação)

**Files:**
- Modify: `src/app/lib/partida.ts` (adicionar funções ao final)
- Test: `src/app/lib/partida.test.ts` (adicionar blocos ao final)

**Interfaces:**
- Consumes: `sortearTemaExcluindo` e `temas` de `@/app/data/temas` (Task 1); tipos e `criarPartida` da Task 2.
- Produces (de `@/app/lib/partida`):
  - `revelarTema(partida: PartidaDuplas): PartidaDuplas` — sorteia tema inédito, etapa → `"tema"`
  - `iniciarTimer(partida: PartidaDuplas): PartidaDuplas` — etapa → `"timer"`
  - `fimDoTempo(partida: PartidaDuplas): PartidaDuplas` — etapa → `"pontuacao"`
  - `marcarPonto(partida: PartidaDuplas, dupla: number): PartidaDuplas` — +1 ponto (dupla 1-based); avança rodada (etapa `"rodada"`) ou encerra (etapa `"placar"`)

- [ ] **Step 1: Escrever os testes que falham** — adicionar ao final de `src/app/lib/partida.test.ts` (acrescentar `fimDoTempo, iniciarTimer, marcarPonto, revelarTema` ao import de `@/app/lib/partida` e `import { temas } from "@/app/data/temas";` no topo)

```ts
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
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `npm test`
Expected: FAIL — `revelarTema`, `iniciarTimer`, `fimDoTempo`, `marcarPonto` não exportadas.

- [ ] **Step 3: Implementar** — adicionar ao final de `src/app/lib/partida.ts` (acrescentar `import { sortearTemaExcluindo, temas } from "@/app/data/temas";` no topo)

```ts
export function revelarTema(partida: PartidaDuplas): PartidaDuplas {
  const esgotou = partida.temasUsados.length >= temas.length;
  const usados = esgotou ? [] : partida.temasUsados;
  const tema = sortearTemaExcluindo(usados);
  return {
    ...partida,
    temaAtualId: tema.id,
    temasUsados: [...usados, tema.id],
    etapa: "tema",
  };
}

export function iniciarTimer(partida: PartidaDuplas): PartidaDuplas {
  return { ...partida, etapa: "timer" };
}

export function fimDoTempo(partida: PartidaDuplas): PartidaDuplas {
  return { ...partida, etapa: "pontuacao" };
}

export function marcarPonto(partida: PartidaDuplas, dupla: number): PartidaDuplas {
  const pontos = partida.pontos.map((p, indice) =>
    indice + 1 === dupla ? p + 1 : p
  );
  if (partida.rodadaAtual < partida.config.totalRodadas) {
    return {
      ...partida,
      pontos,
      rodadaAtual: partida.rodadaAtual + 1,
      temaAtualId: null,
      etapa: "rodada",
    };
  }
  return { ...partida, pontos, temaAtualId: null, etapa: "placar" };
}
```

- [ ] **Step 4: Rodar e ver passar**

Run: `npm test`
Expected: PASS (todos os testes até aqui).

- [ ] **Step 5: Commit**

```bash
git add src/app/lib/partida.ts src/app/lib/partida.test.ts
git commit -m "feat: transicoes da partida de duplas (tema, timer, pontuacao, placar)"
```

---

### Task 4: Persistência defensiva em localStorage

**Files:**
- Create: `src/app/lib/partida-storage.ts`
- Test: `src/app/lib/partida-storage.test.ts`

**Interfaces:**
- Consumes: `PartidaDuplas` (Task 2); `criarPartida` (Task 2, só nos testes).
- Produces (de `@/app/lib/partida-storage`):
  - `carregarPartida(): PartidaDuplas | null` — null se não há nada salvo, JSON inválido, formato incompatível ou fora do browser
  - `salvarPartida(partida: PartidaDuplas): void`
  - `limparPartida(): void`

- [ ] **Step 1: Escrever os testes que falham** em `src/app/lib/partida-storage.test.ts`

```ts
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
});
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `npm test`
Expected: FAIL — módulo `@/app/lib/partida-storage` não existe.

- [ ] **Step 3: Implementar** em `src/app/lib/partida-storage.ts`

```ts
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
```

- [ ] **Step 4: Rodar e ver passar**

Run: `npm test`
Expected: PASS (todos os testes até aqui).

- [ ] **Step 5: Commit**

```bash
git add src/app/lib/partida-storage.ts src/app/lib/partida-storage.test.ts
git commit -m "feat: persistencia defensiva da partida em localStorage"
```

---

### Task 5: Telas da rodada (início, tema+timer, pontuação)

**Files:**
- Create: `src/components/game/inicio-rodada-screen.tsx`
- Create: `src/components/game/tema-duplas-screen.tsx`
- Create: `src/components/game/pontuacao-screen.tsx`

Componentes de apresentação puros (props + callbacks, sem estado de partida). Sem testes unitários — verificação por typecheck agora e manualmente na Task 8, conforme o spec.

**Interfaces:**
- Consumes: `Tema` de `@/app/types/tema`; `DURACAO_TIMER_SEGUNDOS` de `@/app/types/partida` (Task 2); `Timer` de `@/components/game/timer` (existente: props `segundos: number`, `onFim: () => void`); `Button` de `@/components/ui/button`.
- Produces:
  - `InicioRodadaScreen({ rodada, totalRodadas, dupla, onMostrarTema }: { rodada: number; totalRodadas: number; dupla: number; onMostrarTema: () => void })`
  - `TemaDuplasScreen({ tema, timerAtivo, onIniciarTimer, onFimDoTempo }: { tema: Tema; timerAtivo: boolean; onIniciarTimer: () => void; onFimDoTempo: () => void })`
  - `PontuacaoScreen({ pontos, onMarcar }: { pontos: number[]; onMarcar: (dupla: number) => void })` — `dupla` 1-based

- [ ] **Step 1: Criar `src/components/game/inicio-rodada-screen.tsx`**

```tsx
"use client";

import { Button } from "@/components/ui/button";

interface InicioRodadaScreenProps {
  rodada: number;
  totalRodadas: number;
  dupla: number;
  onMostrarTema: () => void;
}

export function InicioRodadaScreen({
  rodada,
  totalRodadas,
  dupla,
  onMostrarTema,
}: InicioRodadaScreenProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-8 text-center">
      <span className="text-sm uppercase tracking-[0.3em] text-muted-foreground">
        Rodada {rodada} de {totalRodadas}
      </span>
      <h1 className="text-4xl font-bold text-foreground sm:text-5xl">
        Celular com a Dupla {dupla}
      </h1>
      <Button size="lg" onClick={onMostrarTema}>
        Mostrar tema
      </Button>
    </div>
  );
}
```

- [ ] **Step 2: Criar `src/components/game/tema-duplas-screen.tsx`** (a etapa "timer" é a mesma tela com o Timer no lugar do botão)

```tsx
"use client";

import { DURACAO_TIMER_SEGUNDOS } from "@/app/types/partida";
import { Tema } from "@/app/types/tema";
import { Timer } from "@/components/game/timer";
import { Button } from "@/components/ui/button";

interface TemaDuplasScreenProps {
  tema: Tema;
  timerAtivo: boolean;
  onIniciarTimer: () => void;
  onFimDoTempo: () => void;
}

export function TemaDuplasScreen({
  tema,
  timerAtivo,
  onIniciarTimer,
  onFimDoTempo,
}: TemaDuplasScreenProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-6 text-center">
      <span className="text-sm uppercase tracking-[0.3em] text-muted-foreground">
        Tema
      </span>
      <h1 className="text-3xl font-bold text-foreground sm:text-4xl">
        {tema.tema}
      </h1>
      {timerAtivo ? (
        <Timer segundos={DURACAO_TIMER_SEGUNDOS} onFim={onFimDoTempo} />
      ) : (
        <Button size="lg" onClick={onIniciarTimer}>
          Iniciar temporizador
        </Button>
      )}
    </div>
  );
}
```

- [ ] **Step 3: Criar `src/components/game/pontuacao-screen.tsx`**

```tsx
"use client";

import { Button } from "@/components/ui/button";

interface PontuacaoScreenProps {
  pontos: number[];
  onMarcar: (dupla: number) => void;
}

export function PontuacaoScreen({ pontos, onMarcar }: PontuacaoScreenProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-6 text-center">
      <span className="text-sm uppercase tracking-[0.3em] text-muted-foreground">
        Quem pontuou?
      </span>
      <p className="text-muted-foreground">
        Conseguiu? Marque a dupla desafiada. Falhou? Marque quem duvidou.
      </p>
      <div className="flex w-full flex-col gap-3">
        {pontos.map((pontosDaDupla, indice) => (
          <Button
            key={indice}
            variant="outline"
            size="lg"
            className="justify-between"
            onClick={() => onMarcar(indice + 1)}
          >
            <span>Dupla {indice + 1}</span>
            <span className="tabular-nums">{pontosDaDupla} pts</span>
          </Button>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Typecheck**

Run: `npx tsc --noEmit`
Expected: sem erros.

- [ ] **Step 5: Commit**

```bash
git add src/components/game/inicio-rodada-screen.tsx src/components/game/tema-duplas-screen.tsx src/components/game/pontuacao-screen.tsx
git commit -m "feat: telas da rodada do modo duplas"
```

---

### Task 6: Telas de configuração e placar final

**Files:**
- Create: `src/components/game/config-duplas-screen.tsx`
- Create: `src/components/game/placar-final-screen.tsx`

Sem testes unitários — verificação por typecheck agora e manualmente na Task 8, conforme o spec.

**Interfaces:**
- Consumes: `ConfigPartida` e `LIMITES` de `@/app/types/partida` (Task 2); `Button` de `@/components/ui/button`.
- Produces:
  - `ConfigDuplasScreen({ temPartidaSalva, onIniciar, onContinuar, onNovaPartida }: { temPartidaSalva: boolean; onIniciar: (config: ConfigPartida) => void; onContinuar: () => void; onNovaPartida: () => void })`
  - `PlacarFinalScreen({ pontos, vencedoras, onJogarDeNovo, onVoltarInicio }: { pontos: number[]; vencedoras: number[]; onJogarDeNovo: () => void; onVoltarInicio: () => void })` — `vencedoras` 1-based

- [ ] **Step 1: Criar `src/components/game/config-duplas-screen.tsx`**

```tsx
"use client";

import { useState } from "react";
import { ConfigPartida, LIMITES } from "@/app/types/partida";
import { Button } from "@/components/ui/button";

interface StepperProps {
  rotulo: string;
  valor: number;
  min: number;
  max: number;
  onMudar: (valor: number) => void;
}

function Stepper({ rotulo, valor, min, max, onMudar }: StepperProps) {
  return (
    <div className="flex w-full items-center justify-between gap-4">
      <span className="text-muted-foreground">{rotulo}</span>
      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          size="icon"
          aria-label={`Diminuir ${rotulo}`}
          disabled={valor <= min}
          onClick={() => onMudar(valor - 1)}
        >
          −
        </Button>
        <span className="w-8 text-xl font-bold tabular-nums">{valor}</span>
        <Button
          variant="outline"
          size="icon"
          aria-label={`Aumentar ${rotulo}`}
          disabled={valor >= max}
          onClick={() => onMudar(valor + 1)}
        >
          +
        </Button>
      </div>
    </div>
  );
}

interface ConfigDuplasScreenProps {
  temPartidaSalva: boolean;
  onIniciar: (config: ConfigPartida) => void;
  onContinuar: () => void;
  onNovaPartida: () => void;
}

export function ConfigDuplasScreen({
  temPartidaSalva,
  onIniciar,
  onContinuar,
  onNovaPartida,
}: ConfigDuplasScreenProps) {
  const [quantidadeDuplas, setQuantidadeDuplas] = useState<number>(
    LIMITES.duplas.padrao
  );
  const [totalRodadas, setTotalRodadas] = useState<number>(
    LIMITES.rodadas.padrao
  );
  const [mostrarConfig, setMostrarConfig] = useState(!temPartidaSalva);

  if (!mostrarConfig) {
    return (
      <div className="flex flex-col items-center justify-center gap-6 text-center">
        <h1 className="text-3xl font-bold text-foreground">
          Partida em andamento
        </h1>
        <div className="flex flex-col gap-3">
          <Button size="lg" onClick={onContinuar}>
            Continuar partida
          </Button>
          <Button
            variant="outline"
            size="lg"
            onClick={() => {
              onNovaPartida();
              setMostrarConfig(true);
            }}
          >
            Nova partida
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center gap-8 text-center">
      <h1 className="text-3xl font-bold text-foreground">Modo Duplas</h1>
      <div className="flex w-full flex-col gap-4">
        <Stepper
          rotulo="Duplas"
          valor={quantidadeDuplas}
          min={LIMITES.duplas.min}
          max={LIMITES.duplas.max}
          onMudar={setQuantidadeDuplas}
        />
        <Stepper
          rotulo="Rodadas"
          valor={totalRodadas}
          min={LIMITES.rodadas.min}
          max={LIMITES.rodadas.max}
          onMudar={setTotalRodadas}
        />
      </div>
      <Button size="lg" onClick={() => onIniciar({ quantidadeDuplas, totalRodadas })}>
        Iniciar jogo
      </Button>
    </div>
  );
}
```

- [ ] **Step 2: Criar `src/components/game/placar-final-screen.tsx`**

```tsx
"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface PlacarFinalScreenProps {
  pontos: number[];
  vencedoras: number[];
  onJogarDeNovo: () => void;
  onVoltarInicio: () => void;
}

export function PlacarFinalScreen({
  pontos,
  vencedoras,
  onJogarDeNovo,
  onVoltarInicio,
}: PlacarFinalScreenProps) {
  const titulo =
    vencedoras.length > 1
      ? `Empate! Duplas ${vencedoras.join(" e ")}`
      : `Dupla ${vencedoras[0]} venceu!`;

  return (
    <div className="flex flex-col items-center justify-center gap-6 text-center">
      <span className="text-sm uppercase tracking-[0.3em] text-muted-foreground">
        Fim de jogo
      </span>
      <h1 className="text-3xl font-bold text-foreground sm:text-4xl">{titulo}</h1>
      <div className="flex w-full flex-col gap-2">
        {pontos.map((pontosDaDupla, indice) => (
          <div
            key={indice}
            className={cn(
              "flex items-center justify-between rounded-md border border-border px-4 py-2",
              vencedoras.includes(indice + 1) && "bg-accent"
            )}
          >
            <span>Dupla {indice + 1}</span>
            <span className="font-bold tabular-nums">{pontosDaDupla} pts</span>
          </div>
        ))}
      </div>
      <div className="flex gap-3">
        <Button size="lg" onClick={onJogarDeNovo}>
          Jogar de novo
        </Button>
        <Button variant="outline" size="lg" onClick={onVoltarInicio}>
          Voltar ao início
        </Button>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Typecheck**

Run: `npx tsc --noEmit`
Expected: sem erros.

- [ ] **Step 4: Commit**

```bash
git add src/components/game/config-duplas-screen.tsx src/components/game/placar-final-screen.tsx
git commit -m "feat: telas de configuracao e placar final do modo duplas"
```

---

### Task 7: Página /duplas (orquestração + persistência)

**Files:**
- Create: `src/app/duplas/page.tsx`

**Interfaces:**
- Consumes: tudo que as Tasks 1–6 produzem (funções de `@/app/lib/partida`, `@/app/lib/partida-storage`, `temaPorId` de `@/app/data/temas`, os 5 componentes de tela, tipos de `@/app/types/partida`).
- Produces: rota `/duplas`. Regras de orquestração:
  - Ao montar, carrega partida salva; se `etapa !== "placar"`, oferece continuar.
  - Salva em localStorage a cada mudança de `partida`.
  - "Jogar de novo" → `criarPartida(partida.config, partida.temasUsados)` (mantém temas usados).
  - "Voltar ao início" → `limparPartida()` + navegar para `/`.
  - Recarregar durante a etapa `"timer"` reinicia o timer em 30s (aceito pelo spec).

- [ ] **Step 1: Criar `src/app/duplas/page.tsx`**

```tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { temaPorId } from "@/app/data/temas";
import {
  criarPartida,
  duplaDaVez,
  fimDoTempo,
  iniciarTimer,
  marcarPonto,
  revelarTema,
  vencedoras,
} from "@/app/lib/partida";
import {
  carregarPartida,
  limparPartida,
  salvarPartida,
} from "@/app/lib/partida-storage";
import { ConfigPartida, PartidaDuplas } from "@/app/types/partida";
import { ConfigDuplasScreen } from "@/components/game/config-duplas-screen";
import { InicioRodadaScreen } from "@/components/game/inicio-rodada-screen";
import { PlacarFinalScreen } from "@/components/game/placar-final-screen";
import { PontuacaoScreen } from "@/components/game/pontuacao-screen";
import { TemaDuplasScreen } from "@/components/game/tema-duplas-screen";

export default function DuplasPage() {
  const router = useRouter();
  const [carregado, setCarregado] = useState(false);
  const [partida, setPartida] = useState<PartidaDuplas | null>(null);
  const [partidaSalva, setPartidaSalva] = useState<PartidaDuplas | null>(null);

  useEffect(() => {
    const salva = carregarPartida();
    if (salva && salva.etapa !== "placar") {
      setPartidaSalva(salva);
    }
    setCarregado(true);
  }, []);

  useEffect(() => {
    if (partida) {
      salvarPartida(partida);
    }
  }, [partida]);

  if (!carregado) return null;

  const conteudo = partida ? (
    <>
      {partida.etapa === "rodada" && (
        <InicioRodadaScreen
          rodada={partida.rodadaAtual}
          totalRodadas={partida.config.totalRodadas}
          dupla={duplaDaVez(partida)}
          onMostrarTema={() => setPartida(revelarTema(partida))}
        />
      )}

      {(partida.etapa === "tema" || partida.etapa === "timer") &&
        (() => {
          const tema = temaPorId(partida.temaAtualId);
          if (!tema) return null;
          return (
            <TemaDuplasScreen
              tema={tema}
              timerAtivo={partida.etapa === "timer"}
              onIniciarTimer={() => setPartida(iniciarTimer(partida))}
              onFimDoTempo={() => setPartida(fimDoTempo(partida))}
            />
          );
        })()}

      {partida.etapa === "pontuacao" && (
        <PontuacaoScreen
          pontos={partida.pontos}
          onMarcar={(dupla) => setPartida(marcarPonto(partida, dupla))}
        />
      )}

      {partida.etapa === "placar" && (
        <PlacarFinalScreen
          pontos={partida.pontos}
          vencedoras={vencedoras(partida)}
          onJogarDeNovo={() =>
            setPartida(criarPartida(partida.config, partida.temasUsados))
          }
          onVoltarInicio={() => {
            limparPartida();
            router.push("/");
          }}
        />
      )}
    </>
  ) : (
    <ConfigDuplasScreen
      temPartidaSalva={partidaSalva !== null}
      onIniciar={(config: ConfigPartida) => setPartida(criarPartida(config))}
      onContinuar={() => setPartida(partidaSalva)}
      onNovaPartida={() => {
        limparPartida();
        setPartidaSalva(null);
      }}
    />
  );

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-8 text-foreground">
      <div className="w-full max-w-2xl rounded-3xl border border-border bg-card/80 p-8 shadow-2xl shadow-black/20 backdrop-blur">
        {conteudo}
      </div>
    </main>
  );
}
```

- [ ] **Step 2: Typecheck e testes**

Run: `npx tsc --noEmit && npm test`
Expected: sem erros; todos os testes passam.

- [ ] **Step 3: Build de produção**

Run: `npm run build`
Expected: build conclui com sucesso, rota `/duplas` listada na saída.

- [ ] **Step 4: Commit**

```bash
git add src/app/duplas/page.tsx
git commit -m "feat: pagina /duplas com maquina de etapas e persistencia"
```

---

### Task 8: Home com dois modos + verificação manual

**Files:**
- Modify: `src/app/page.tsx` (apenas o bloco do botão "Jogar")

**Interfaces:**
- Consumes: rotas `/jogo` (existente) e `/duplas` (Task 7).
- Produces: home com os botões "Modo Clássico" e "Modo Duplas".

- [ ] **Step 1: Substituir o bloco do botão em `src/app/page.tsx`** — trocar

```tsx
        <div className="mt-8">
          <Button asChild size="lg">
            <Link href="/jogo">Jogar</Link>
          </Button>
        </div>
```

por

```tsx
        <div className="mt-8 flex flex-col items-center gap-3">
          <Button asChild size="lg">
            <Link href="/jogo">Modo Clássico</Link>
          </Button>
          <Button asChild size="lg" variant="secondary">
            <Link href="/duplas">Modo Duplas</Link>
          </Button>
        </div>
```

- [ ] **Step 2: Verificação automatizada completa**

Run: `npx tsc --noEmit && npm test && npm run build`
Expected: tudo passa; rotas `/`, `/jogo` e `/duplas` no build.

- [ ] **Step 3: Verificação manual no navegador** (`npm run dev`, abrir http://localhost:3000)

Checklist:
1. Home mostra "Modo Clássico" e "Modo Duplas"; o clássico segue funcionando igual (categoria → revelar → timer 30s → volta à home).
2. `/duplas`: configurar 2 duplas × 2 rodadas → "Iniciar jogo".
3. Rodada 1: "Rodada 1 de 2 — Celular com a Dupla 1" → "Mostrar tema" mostra tema sem categoria → "Iniciar temporizador" → timer 30s (vermelho nos últimos 10s) → tela "Quem pontuou?" com Dupla 1 e Dupla 2 → marcar Dupla 1.
4. Rodada 2 indica Dupla 2 com o celular; marcar Dupla 2 → placar final mostra "Empate! Duplas 1 e 2" com 1 pt cada.
5. "Jogar de novo" começa nova partida com placar zerado; os temas das rodadas anteriores não se repetem.
6. Recarregar a página no meio de uma partida (ex.: na tela "Quem pontuou?") → aparece "Continuar partida"; continuar mantém rodada e pontos; "Nova partida" descarta.
7. "Voltar ao início" leva à home; voltar a `/duplas` mostra a configuração (sem "Continuar partida").

- [ ] **Step 4: Commit**

```bash
git add src/app/page.tsx
git commit -m "feat: home com escolha entre modo classico e modo duplas"
```
