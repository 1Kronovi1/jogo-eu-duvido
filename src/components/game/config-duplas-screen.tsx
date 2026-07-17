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
