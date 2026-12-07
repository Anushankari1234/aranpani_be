'use client';

import { FormEvent, useState } from 'react';
import type { WeatherReport } from '@/lib/weather';
import { CurrentWeather, Forecast, WeatherSkeleton } from './weather-sections';

const initialCity = 'Lisbon';

export function WeatherApp() {
  const [city, setCity] = useState(initialCity);
  const [report, setReport] = useState<WeatherReport | null>(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  async function searchWeather(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setHasSearched(true);
    setIsLoading(true);
    try {
      const response = await fetch(`/api/weather?city=${encodeURIComponent(city)}`);
      const payload = (await response.json()) as WeatherReport | { error?: string };
      if (!response.ok) {
        const errorPayload = payload as { error?: string };
        setReport(null);
        setError(errorPayload.error ?? 'Could not load that forecast.');
        return;
      }
      setReport(payload as WeatherReport);
    } catch {
      setReport(null);
      setError('We could not reach the forecast service. Check your connection and try again.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main id="main-content" className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
      <header className="border-border flex flex-col gap-8 border-b pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-xl">
          <p className="text-primary text-sm font-medium tracking-[0.16em] uppercase">
            Forecast, without the fuss
          </p>
          <h1 className="font-heading mt-3 text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Know what the sky has planned.
          </h1>
          <p className="text-muted-foreground mt-4 max-w-lg text-base leading-7 text-pretty">
            Search any city for a clear view of the weather right now and the next five days.
          </p>
        </div>
        <form
          className="flex w-full max-w-md flex-col gap-3 sm:flex-row"
          role="search"
          onSubmit={searchWeather}
        >
          <label className="sr-only" htmlFor="city">
            Search by city
          </label>
          <input
            id="city"
            name="city"
            value={city}
            onChange={(event) => setCity(event.target.value)}
            placeholder="Search a city"
            minLength={2}
            maxLength={80}
            required
            className={
              'border-border bg-card focus-visible:ring-ring min-h-12 flex-1 rounded-[var(--radius-control)] ' +
              'border px-4 text-base shadow-sm transition outline-none focus-visible:ring-2'
            }
          />
          <button
            type="submit"
            disabled={isLoading}
            className={
              'bg-primary text-primary-foreground focus-visible:outline-ring min-h-12 rounded-[var(--radius-control)] ' +
              'px-5 font-semibold shadow-sm transition duration-150 hover:opacity-90 focus-visible:outline-2 ' +
              'active:scale-[0.98] disabled:cursor-wait disabled:opacity-60'
            }
          >
            {isLoading ? 'Searching…' : 'Search'}
          </button>
        </form>
      </header>

      <div className="pt-8">
        {isLoading && <WeatherSkeleton />}
        {!isLoading && error && (
          <div
            role="alert"
            className="border-destructive/30 bg-destructive/5 text-destructive rounded-[var(--radius-container)] border p-5"
          >
            <p className="font-semibold">Forecast unavailable</p>
            <p className="mt-1 text-sm">{error}</p>
          </div>
        )}
        {!isLoading && !error && report && (
          <>
            <CurrentWeather report={report} />
            <Forecast report={report} />
          </>
        )}
        {!isLoading && !error && !report && !hasSearched && (
          <div className="border-border bg-card rounded-[var(--radius-container)] border border-dashed p-10 text-center sm:p-16">
            <p className="text-5xl" aria-hidden="true">
              ☼
            </p>
            <h2 className="font-heading mt-5 text-2xl font-semibold">Your forecast is waiting.</h2>
            <p className="text-muted-foreground mx-auto mt-2 max-w-md">
              Search for a city above to see live conditions and the week ahead.
            </p>
          </div>
        )}
      </div>
      <p className="text-muted-foreground mt-10 text-xs">Weather data provided by Open-Meteo.</p>
    </main>
  );
}
