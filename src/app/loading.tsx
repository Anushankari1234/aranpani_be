export default function Loading() {
  return (
    <main
      className="mx-auto w-full max-w-6xl space-y-8 px-5 py-8 sm:px-8 sm:py-12"
      role="status"
      aria-busy="true"
      aria-label="Loading weather app"
    >
      <div className="bg-muted h-40 animate-pulse rounded-[var(--radius-container)]" />
      <div className="bg-muted h-64 animate-pulse rounded-[var(--radius-container)]" />
      <span className="sr-only">Loading weather app…</span>
    </main>
  );
}
