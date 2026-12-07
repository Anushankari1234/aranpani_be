'use client';

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-5 text-center">
      <p className="text-5xl" aria-hidden="true">
        ☁
      </p>
      <h1 className="font-heading mt-5 text-2xl font-semibold">Something went wrong</h1>
      <p className="text-muted-foreground mt-2">
        We could not load the weather app. Try again in a moment.
      </p>
      <button
        type="button"
        onClick={reset}
        className="bg-primary text-primary-foreground focus-visible:outline-ring mt-6 min-h-11 rounded-[var(--radius-control)] px-4 font-semibold focus-visible:outline-2"
      >
        Try again
      </button>
    </main>
  );
}
