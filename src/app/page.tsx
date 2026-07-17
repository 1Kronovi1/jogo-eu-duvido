import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-background px-4 text-center text-foreground">
      <div className="w-full max-w-lg rounded-3xl border border-border bg-card/80 p-8 shadow-2xl shadow-black/20 backdrop-blur">
        <div className="space-y-3">
          <h1 className="text-2xl font-semibold">Bem vindo e boa sorte</h1>
          <p className="text-muted-foreground">
            O objetivo aqui é duvidar da capacidade do seu amigo.
          </p>
        </div>
        <div className="mt-8 flex flex-col items-center gap-3">
          <Button asChild size="lg">
            <Link href="/jogo">Modo Clássico</Link>
          </Button>
          <Button asChild size="lg" variant="secondary">
            <Link href="/duplas">Modo Duplas</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}