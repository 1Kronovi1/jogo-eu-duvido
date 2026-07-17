# Modo Duplas — Design

**Data:** 2026-07-17
**Projeto:** jogo-eu-duvido (Next.js 14 + TypeScript + Tailwind + shadcn/ui)

## Contexto

"Eu Duvido" é um party game presencial em que todos os jogadores olham a mesma
tela de celular. No modo atual (clássico), aparece uma **categoria**, os
jogadores dão lances verbais ("consigo falar 4!") até alguém duvidar, o tema é
revelado e o duvidado tem 30 segundos para cumprir o lance.

Este design adiciona o **modo duplas**: quem dá o palpite é o parceiro de quem
vai responder. O app passa a controlar rodadas, pontuação e placar final. Os
lances e o "duvido" continuam acontecendo verbalmente na mesa — o app não
registra palpites.

O modo clássico (`/jogo`) permanece **intocado**.

## Fluxo de telas

A home ganha dois botões: **Modo Clássico** → `/jogo` e **Modo Duplas** →
`/duplas`.

`/duplas` é uma máquina de etapas:

1. **Configuração** — escolher quantidade de duplas (2–8, padrão 2) e número
   de rodadas (1–30, padrão 6), via steppers (+/−). Botão "Iniciar jogo".
   Se houver partida em andamento salva no aparelho, esta tela mostra
   "Continuar partida" e "Nova partida" (que descarta a salva).
2. **Início da rodada** — "Rodada X de Y — celular com a Dupla N" e botão
   "Mostrar tema". Dá tempo do celular chegar à mão certa.
3. **Tema** — o tema aparece direto (sem categoria), em destaque. Abaixo,
   botão "Iniciar temporizador". Os palpites e o "duvido" acontecem
   verbalmente nesta tela.
4. **Timer** — contagem regressiva de **30 segundos fixos**, reutilizando o
   componente `Timer` existente (vermelho pulsando nos últimos 10s). Sem botão
   de encerrar antes: espera-se o tempo acabar.
5. **Quem pontuou?** — tabela com todas as duplas ("Dupla 1"…"Dupla N") e a
   pontuação atual de cada uma. Texto de apoio: *"Conseguiu? Marque a dupla
   desafiada. Falhou? Marque quem duvidou."* Tocar em uma dupla soma +1 a ela
   e avança. Exatamente uma dupla pontua por rodada.
6. **Próxima rodada ou fim** — se restam rodadas, volta à etapa 2 com o
   celular passando para a próxima dupla (rotação circular 1→2→…→N→1, Dupla 1
   começa). Se acabaram, **Placar final**: vencedor em destaque (ou "Empate!"
   listando as duplas empatadas na maior pontuação), tabela com a pontuação de
   todas, e botões "Jogar de novo" (mesma configuração, placar zerado, temas
   usados mantidos para não repetir) e "Voltar ao início" (home).

## Regras

- 1 ponto por rodada, marcado manualmente por quem segura o celular. Se a
  dupla desafiada cumpriu o lance, ela é marcada; se falhou, marca-se quem
  duvidou. O app não valida isso — apenas registra o toque.
- Temas sorteados do banco existente (`temas.ts`, ~250 temas), ignorando a
  categoria. Um tema não se repete dentro da mesma partida (controle por
  `id`). Se o banco se esgotar, a lista de usados é zerada e o sorteio
  continua.

## Estado e persistência

```ts
// src/app/types/partida.ts
interface ConfigPartida {
  quantidadeDuplas: number; // 2–8
  totalRodadas: number;     // 1–30
}

type EtapaDuplas = "rodada" | "tema" | "timer" | "pontuacao" | "placar";

interface PartidaDuplas {
  config: ConfigPartida;
  rodadaAtual: number;   // 1-based
  pontos: number[];      // índice = dupla − 1
  temasUsados: number[]; // ids já sorteados na partida
  temaAtualId: number | null;
  etapa: EtapaDuplas;
}
```

- Todo o estado vive num único objeto `PartidaDuplas`, gravado em
  `localStorage` (chave `eu-duvido:partida-duplas`) a cada mudança —
  recarregar a página não perde a partida.
- Ao abrir `/duplas`, se existir partida salva com `etapa !== "placar"`, a
  tela de configuração oferece continuar. A chave é limpa em "Nova partida" e
  "Voltar ao início"; ela sobrevive ao placar final para que "Jogar de novo"
  mantenha os temas já usados.
- Leitura defensiva: JSON inválido ou incompatível na chave → descarta e
  começa do zero (sem quebrar a página).
- `localStorage` só é acessado no cliente (página já é `"use client"`), após a
  montagem, para não conflitar com SSR.

## Estrutura de código

Seguindo os padrões existentes do projeto:

- `src/app/duplas/page.tsx` — página cliente com a máquina de etapas (mesmo
  padrão de `src/app/jogo/page.tsx`).
- `src/components/game/` — novos componentes de apresentação, um por etapa:
  `config-duplas-screen.tsx`, `inicio-rodada-screen.tsx`,
  `tema-duplas-screen.tsx`, `pontuacao-screen.tsx`, `placar-final-screen.tsx`.
  Todos recebem dados e callbacks via props, sem estado de partida próprio.
- `src/app/lib/partida.ts` — lógica pura da partida: criar partida, sortear
  tema sem repetição, marcar ponto, avançar rodada, dupla da vez, calcular
  vencedor/empate. Funções puras (estado antigo → estado novo), testáveis.
- `src/app/lib/partida-storage.ts` — `carregarPartida` / `salvarPartida` /
  `limparPartida` sobre `localStorage`, com leitura defensiva.
- `src/app/data/temas.ts` — ganha `sortearTemaExcluindo(idsUsados)`;
  `sortearTema()` atual permanece para o modo clássico.
- `src/components/game/timer.tsx` — reutilizado sem mudanças.
- `src/app/page.tsx` — home passa a oferecer os dois modos.

## Tratamento de erros

- Estado salvo corrompido → descartado silenciosamente, começa nova
  configuração.
- Configuração fora dos limites é impossível pela UI (steppers com min/max);
  a lógica pura ainda valida limites por segurança.

## Testes

O projeto não tem infraestrutura de testes. Adicionar **Vitest** (dev
dependency) apenas para a lógica pura de `partida.ts`: rotação da dupla da
vez, sorteio sem repetição (incluindo esgotamento do banco), soma de pontos,
vencedor e empate, e serialização/validação do estado salvo. Componentes de
tela são verificados manualmente rodando o dev server (partida completa com 2
duplas × 2 rodadas, e recarga da página no meio da partida para conferir a
retomada).

## Fora de escopo

- Mudanças no modo clássico (fluxo, timer, telas).
- Registro de palpites/lances no app.
- Nomes personalizados de duplas, timer configurável, botão de encerrar o
  tempo antes (decisões explícitas do usuário).
- Curadoria do banco de temas (ex.: tema duplicado "Personagens de Game of
  Thrones", ids 46 e 106) — pode ser feita depois, sem impacto neste design.
