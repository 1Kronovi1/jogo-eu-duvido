import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 px-4 text-center">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold">Bem vindo e boa sorte</h1>
        <p className="text-muted-foreground">
          O objetivo aqui é duvidar da capacidade do seu amigo.
        </p>
      </div>
      <Button asChild size="lg">
        <Link href="/jogo">Jogar</Link>
      </Button>
    </main>
  );
}