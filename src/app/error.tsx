"use client";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 text-center">
      <h2 className="text-xl font-semibold">Algo deu errado.</h2>
      <button onClick={reset} className="underline text-muted-foreground">
        Tentar novamente
      </button>
    </main>
  );
}