'use client';

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-6 text-center">
      <h1 className="font-heading text-2xl font-semibold">We couldn’t load your tasks.</h1>
      <p className="text-muted-foreground mt-3">
        Your tasks are still safe. Try loading this list again.
      </p>
      <button
        type="button"
        onClick={reset}
        className="bg-primary text-primary-foreground focus:ring-ring focus-visible:outline-ring mt-6 min-h-11 rounded-[var(--radius-control)] px-5 font-semibold focus:ring-2 focus-visible:outline-2"
      >
        Try again
      </button>
    </main>
  );
}
