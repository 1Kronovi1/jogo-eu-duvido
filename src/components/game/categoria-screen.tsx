"use client";

import { Button } from "@/components/ui/button";
import { Tema } from "@/app/types/tema";

interface CategoriaScreenProps {
  tema: Tema;
  onRevelar: () => void;
}

export function CategoriaScreen({ tema, onRevelar }: CategoriaScreenProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-8 text-center">
      <span className="text-sm uppercase tracking-[0.3em] text-muted-foreground">
        Categoria
      </span>
      <h1 className="text-4xl font-bold text-foreground sm:text-5xl">
        {tema.categoria}
      </h1>
      <Button size="lg" onClick={onRevelar}>
        Revelar tema
      </Button>
    </div>
  );
}