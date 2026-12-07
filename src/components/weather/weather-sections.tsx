import type { WeatherReport } from '@/lib/weather';

export function WeatherSkeleton() {
  return (
    <div className="space-y-4" role="status" aria-label="Loading forecast">
      <div className="bg-muted h-64 animate-pulse rounded-[var(--radius-container)]" />
      <div className="grid gap-3 sm:grid-cols-5">
        {Array.from({ length: 5 }, (_, index) => (
          <div
            className="bg-muted h-36 animate-pulse rounded-[var(--radius-container)]"
            key={index}
          />
        ))}
      </div>
      <span className="sr-only">Loading forecast…</span>
    </div>
  );
}

export function CurrentWeather({ report }: { report: WeatherReport }) {
  const { current, location } = report;
  return (
    <section
      className={
        'bg-primary text-primary-foreground overflow-hidden rounded-[var(--radius-container)] ' +
        'shadow-[0_18px_40px_rgb(20_72_112_/_0.18)]'
      }
      aria-labelledby="current-heading"
    >
      <div className="grid gap-8 p-6 sm:p-8 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <p className="text-primary-foreground/70 text-sm font-medium tracking-[0.16em] uppercase">
            Current weather
          </p>
          <h2
            id="current-heading"
            className="font-heading mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
          >
            {location.name}
          </h2>
          <p className="text-primary-foreground/75 mt-2 text-base">
            {[location.region, location.country].filter(Boolean).join(', ')}
          </p>
          <p className="text-primary-foreground/90 mt-8 text-lg text-pretty">
            {current.description}
          </p>
        </div>
        <div className="flex items-end gap-4">
          <span className="text-7xl leading-none" aria-hidden="true">
            {weatherMark(current.weatherCode)}
          </span>
          <p className="font-heading text-7xl leading-none font-semibold tracking-[-0.08em]">
            {Math.round(current.temperature)}°
            <span className="ml-2 align-top text-2xl font-normal tracking-normal">C</span>
          </p>
        </div>
      </div>
      <dl className="border-primary-foreground/15 bg-primary-foreground/10 grid grid-cols-3 border-t text-sm">
        <div className="p-4 sm:px-8">
          <dt className="text-primary-foreground/60">Feels like</dt>
          <dd className="mt-1 font-semibold">{Math.round(current.feelsLike)}°</dd>
        </div>
        <div className="border-primary-foreground/15 border-x p-4 sm:px-8">
          <dt className="text-primary-foreground/60">Humidity</dt>
          <dd className="mt-1 font-semibold">{current.humidity}%</dd>
        </div>
        <div className="p-4 sm:px-8">
          <dt className="text-primary-foreground/60">Wind</dt>
          <dd className="mt-1 font-semibold">{Math.round(current.windSpeed)} km/h</dd>
        </div>
      </dl>
    </section>
  );
}

export function Forecast({ report }: { report: WeatherReport }) {
  return (
    <section className="mt-8" aria-labelledby="forecast-heading">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-primary text-sm font-medium tracking-[0.16em] uppercase">
            The week ahead
          </p>
          <h2
            id="forecast-heading"
            className="font-heading mt-2 text-2xl font-semibold tracking-tight"
          >
            5-day forecast
          </h2>
        </div>
        <p className="text-muted-foreground hidden text-right text-sm sm:block">
          Local time · {report.location.timezone}
        </p>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-5">
        {report.daily.map((day, index) => (
          <article
            className={
              'border-border bg-card rounded-[var(--radius-container)] border p-4 ' +
              'shadow-[0_4px_18px_rgb(15_23_42_/_0.04)] transition-transform duration-150 ' +
              'hover:-translate-y-0.5'
            }
            key={day.date}
          >
            <p className="font-heading font-semibold">{formatDay(day.date, index)}</p>
            <p className="text-muted-foreground mt-1 text-sm">{formatDate(day.date)}</p>
            <p className="mt-6 text-4xl" aria-hidden="true">
              {weatherMark(day.weatherCode)}
            </p>
            <p className="text-muted-foreground mt-4 text-sm">{day.description}</p>
            <p className="font-heading mt-4 text-xl font-semibold">
              <span>{Math.round(day.high)}°</span>
              <span className="text-muted-foreground ml-2">{Math.round(day.low)}°</span>
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}

function formatDay(date: string, index: number) {
  if (index === 0) return 'Today';
  return new Intl.DateTimeFormat('en', { weekday: 'short' }).format(new Date(`${date}T12:00:00`));
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(
    new Date(`${date}T12:00:00`)
  );
}

function weatherMark(code: number) {
  if (code >= 95) return '⚡';
  if (code >= 71 && code <= 86) return '❄';
  if (code >= 51 && code <= 67) return '☂';
  if (code >= 1 && code <= 48) return '☁';
  return '☀';
}
