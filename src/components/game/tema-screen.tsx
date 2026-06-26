"use client";

import { Tema } from "@/app/types/tema";
import { Timer } from "@/components/game/timer";
import { Button } from "@/components/ui/button";

interface TemaScreenProps {
  tema: Tema;
  onFimDoTempo: () => void;
  onReiniciar: () => void;
}

export function TemaScreen({ tema, onFimDoTempo, onReiniciar }: TemaScreenProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-6 text-center">
      <span className="text-sm uppercase tracking-widest text-muted-foreground">
        Tema revelado
      </span>
      <h1 className="text-4xl font-bold">{tema.tema}</h1>
      <Timer segundos={30} onFim={onFimDoTempo} />
      <Button variant="outline" onClick={onReiniciar}>
        Reiniciar jogo
      </Button>
    </div>
  );
}