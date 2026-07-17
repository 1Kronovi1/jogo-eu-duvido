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
