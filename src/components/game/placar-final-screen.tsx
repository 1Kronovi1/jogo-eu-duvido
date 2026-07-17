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
