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
