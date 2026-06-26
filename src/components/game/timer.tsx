"use client";

import { useEffect, useState } from "react";

interface TimerProps {
  segundos: number;
  onFim: () => void;
}

export function Timer({ segundos, onFim }: TimerProps) {
  const [tempoRestante, setTempoRestante] = useState(segundos);

  useEffect(() => {
    if (tempoRestante <= 0) {
      onFim();
      return;
    }

    const intervalo = setTimeout(() => {
      setTempoRestante((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(intervalo);
  }, [tempoRestante, onFim]);

  const urgente = tempoRestante <= 10;

  return (
    <div
      className={`text-7xl font-bold tabular-nums ${
        urgente ? "text-red-500 animate-pulse" : "text-foreground"
      }`}
    >
      {tempoRestante}s
    </div>
  );
}