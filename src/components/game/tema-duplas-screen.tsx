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
