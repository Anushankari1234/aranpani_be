export default function Loading() {
  return (
    <main
      className="mx-auto w-full max-w-3xl space-y-6 px-5 py-10 sm:px-8 sm:py-16"
      role="status"
      aria-busy="true"
      aria-label="Loading tasks"
    >
      <div className="bg-muted h-4 w-56 animate-pulse rounded" />
      <div className="rounded-container bg-muted h-20 w-full animate-pulse" />
      <div className="rounded-container bg-muted h-72 w-full animate-pulse" />
    </main>
  );
}
