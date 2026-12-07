export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-5 text-center">
      <p className="text-5xl" aria-hidden="true">
        ☼
      </p>
      <h1 className="font-heading mt-5 text-2xl font-semibold">That forecast is not here</h1>
      <p className="text-muted-foreground mt-2">
        Search again with a city name to find a live forecast.
      </p>
    </main>
  );
}
