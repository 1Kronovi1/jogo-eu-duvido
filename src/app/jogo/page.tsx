"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Tema } from "@/app/types/tema";
import { sortearTema } from "@/app/data/temas";
import { CategoriaScreen } from "@/components/game/categoria-screen";
import { TemaScreen } from "@/components/game/tema-screen";

type Etapa = "categoria" | "tema";

export default function JogoPage() {
  const router = useRouter();
  const [temaAtual, setTemaAtual] = useState<Tema | null>(null);
  const [etapa, setEtapa] = useState<Etapa>("categoria");

  useEffect(() => {
    setTemaAtual(sortearTema());
  }, []);

  function handleReiniciar() {
    setTemaAtual(sortearTema());
    setEtapa("categoria");
  }

  function handleFimDoTempo() {
    router.push("/");
  }

  if (!temaAtual) return null;

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      {etapa === "categoria" && (
        <CategoriaScreen
          tema={temaAtual}
          onRevelar={() => setEtapa("tema")}
        />
      )}

      {etapa === "tema" && (
        <TemaScreen
          tema={temaAtual}
          onFimDoTempo={handleFimDoTempo}
          onReiniciar={handleReiniciar}
        />
      )}
    </main>
  );
}