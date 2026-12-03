'use client';

export default function Error({ reset }: { reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-5 text-center">
      <h1 className="font-heading text-2xl font-semibold">Something went wrong.</h1>
      <p className="text-muted-foreground mt-2">Your tasks are safe. Try loading the list again.</p>
      <button
        type="button"
        onClick={reset}
        className="rounded-control bg-primary text-primary-foreground mt-6 min-h-11 px-5 font-semibold"
      >
        Try again
      </button>
    </main>
  );
}
