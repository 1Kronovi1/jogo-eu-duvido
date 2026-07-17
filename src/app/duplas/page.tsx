"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { temaPorId } from "@/app/data/temas";
import {
  criarPartida,
  duplaDaVez,
  fimDoTempo,
  iniciarTimer,
  marcarPonto,
  revelarTema,
  vencedoras,
} from "@/app/lib/partida";
import {
  carregarPartida,
  limparPartida,
  salvarPartida,
} from "@/app/lib/partida-storage";
import { ConfigPartida, PartidaDuplas } from "@/app/types/partida";
import { ConfigDuplasScreen } from "@/components/game/config-duplas-screen";
import { InicioRodadaScreen } from "@/components/game/inicio-rodada-screen";
import { PlacarFinalScreen } from "@/components/game/placar-final-screen";
import { PontuacaoScreen } from "@/components/game/pontuacao-screen";
import { TemaDuplasScreen } from "@/components/game/tema-duplas-screen";

export default function DuplasPage() {
  const router = useRouter();
  const [carregado, setCarregado] = useState(false);
  const [partida, setPartida] = useState<PartidaDuplas | null>(null);
  const [partidaSalva, setPartidaSalva] = useState<PartidaDuplas | null>(null);

  useEffect(() => {
    const salva = carregarPartida();
    if (salva && salva.etapa !== "placar") {
      setPartidaSalva(salva);
    }
    setCarregado(true);
  }, []);

  useEffect(() => {
    if (partida) {
      salvarPartida(partida);
    }
  }, [partida]);

  if (!carregado) return null;

  const conteudo = partida ? (
    <>
      {partida.etapa === "rodada" && (
        <InicioRodadaScreen
          rodada={partida.rodadaAtual}
          totalRodadas={partida.config.totalRodadas}
          dupla={duplaDaVez(partida)}
          onMostrarTema={() => setPartida(revelarTema(partida))}
        />
      )}

      {(partida.etapa === "tema" || partida.etapa === "timer") &&
        (() => {
          const tema = temaPorId(partida.temaAtualId);
          if (!tema) return null;
          return (
            <TemaDuplasScreen
              tema={tema}
              timerAtivo={partida.etapa === "timer"}
              onIniciarTimer={() => setPartida(iniciarTimer(partida))}
              onFimDoTempo={() => setPartida(fimDoTempo(partida))}
            />
          );
        })()}

      {partida.etapa === "pontuacao" && (
        <PontuacaoScreen
          pontos={partida.pontos}
          onMarcar={(dupla) => setPartida(marcarPonto(partida, dupla))}
        />
      )}

      {partida.etapa === "placar" && (
        <PlacarFinalScreen
          pontos={partida.pontos}
          vencedoras={vencedoras(partida)}
          onJogarDeNovo={() =>
            setPartida(criarPartida(partida.config, partida.temasUsados))
          }
          onVoltarInicio={() => {
            limparPartida();
            router.push("/");
          }}
        />
      )}
    </>
  ) : (
    <ConfigDuplasScreen
      temPartidaSalva={partidaSalva !== null}
      onIniciar={(config: ConfigPartida) => setPartida(criarPartida(config))}
      onContinuar={() => setPartida(partidaSalva)}
      onNovaPartida={() => {
        limparPartida();
        setPartidaSalva(null);
      }}
    />
  );

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-8 text-foreground">
      <div className="w-full max-w-2xl rounded-3xl border border-border bg-card/80 p-8 shadow-2xl shadow-black/20 backdrop-blur">
        {conteudo}
      </div>
    </main>
  );
}
