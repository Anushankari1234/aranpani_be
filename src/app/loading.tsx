export default function Loading() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-3xl px-5 py-20">
      <div className="rounded-control bg-muted h-12 w-2/3 animate-pulse" />
      <div className="rounded-container bg-muted mt-8 h-32 animate-pulse" />
    </main>
  );
}
