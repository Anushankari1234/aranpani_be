'use client';

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="font-heading text-2xl font-semibold">We could not load your tasks</h1>
      <p className="text-muted-foreground">Your saved data is safe. Try again in a moment.</p>
      <button
        type="button"
        onClick={reset}
        className="rounded-control bg-primary text-primary-foreground focus-visible:outline-ring min-h-11 px-5 font-semibold focus-visible:outline-2"
      >
        Try again
      </button>
    </main>
  );
}
