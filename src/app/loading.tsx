export default function Loading() {
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-20" role="status" aria-label="Loading tasks">
      <div className="bg-muted h-12 w-3/4 animate-pulse rounded" />
      <div className="bg-muted mt-10 h-12 animate-pulse rounded-[var(--radius-control)]" />
      <div className="border-border mt-8 space-y-2 rounded-[var(--radius-container)] border p-4">
        {[1, 2, 3].map((row) => (
          <div key={row} className="bg-muted h-12 animate-pulse rounded" />
        ))}
      </div>
    </main>
  );
}
