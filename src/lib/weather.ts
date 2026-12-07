import { z } from 'zod';

const geocodingResponseSchema = z.object({
  results: z
    .array(
      z.object({
        name: z.string(),
        latitude: z.number(),
        longitude: z.number(),
        country: z.string().optional(),
        admin1: z.string().optional(),
        timezone: z.string().optional(),
      })
    )
    .optional(),
});

const forecastResponseSchema = z.object({
  timezone: z.string(),
  current: z.object({
    time: z.string(),
    temperature_2m: z.number(),
    apparent_temperature: z.number(),
    relative_humidity_2m: z.number(),
    wind_speed_10m: z.number(),
    weather_code: z.number(),
  }),
  daily: z.object({
    time: z.array(z.string()),
    weather_code: z.array(z.number()),
    temperature_2m_max: z.array(z.number()),
    temperature_2m_min: z.array(z.number()),
    sunrise: z.array(z.string()),
    sunset: z.array(z.string()),
  }),
});

const weatherDescription: Record<number, string> = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Foggy',
  48: 'Rime fog',
  51: 'Light drizzle',
  53: 'Drizzle',
  55: 'Heavy drizzle',
  56: 'Freezing drizzle',
  57: 'Heavy freezing drizzle',
  61: 'Light rain',
  63: 'Rain',
  65: 'Heavy rain',
  66: 'Freezing rain',
  67: 'Heavy freezing rain',
  71: 'Light snow',
  73: 'Snow',
  75: 'Heavy snow',
  77: 'Snow grains',
  80: 'Light showers',
  81: 'Showers',
  82: 'Heavy showers',
  85: 'Light snow showers',
  86: 'Snow showers',
  95: 'Thunderstorm',
  96: 'Thunderstorm with hail',
  99: 'Heavy thunderstorm with hail',
};

export type WeatherReport = {
  location: { name: string; region: string; country: string; timezone: string };
  current: {
    observedAt: string;
    temperature: number;
    feelsLike: number;
    humidity: number;
    windSpeed: number;
    description: string;
    weatherCode: number;
  };
  daily: Array<{
    date: string;
    high: number;
    low: number;
    description: string;
    weatherCode: number;
    sunrise: string;
    sunset: string;
  }>;
};

const apiHeaders = { Accept: 'application/json' };

async function fetchJson(url: URL) {
  const response = await fetch(url, { headers: apiHeaders, next: { revalidate: 900 } });
  if (!response.ok) {
    throw new Error(`Weather provider returned ${response.status}`);
  }
  return response.json();
}

export async function getWeatherReport(city: string): Promise<WeatherReport | null> {
  const geocodeUrl = new URL('https://geocoding-api.open-meteo.com/v1/search');
  geocodeUrl.searchParams.set('name', city);
  geocodeUrl.searchParams.set('count', '1');
  geocodeUrl.searchParams.set('language', 'en');
  geocodeUrl.searchParams.set('format', 'json');

  const geocoding = geocodingResponseSchema.parse(await fetchJson(geocodeUrl));
  const place = geocoding.results?.[0];
  if (!place) return null;

  const forecastUrl = new URL('https://api.open-meteo.com/v1/forecast');
  forecastUrl.searchParams.set('latitude', String(place.latitude));
  forecastUrl.searchParams.set('longitude', String(place.longitude));
  forecastUrl.searchParams.set(
    'current',
    'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code'
  );
  forecastUrl.searchParams.set(
    'daily',
    'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset'
  );
  forecastUrl.searchParams.set('timezone', 'auto');
  forecastUrl.searchParams.set('forecast_days', '5');

  const forecast = forecastResponseSchema.parse(await fetchJson(forecastUrl));
  return {
    location: {
      name: place.name,
      region: place.admin1 ?? '',
      country: place.country ?? '',
      timezone: forecast.timezone,
    },
    current: {
      observedAt: forecast.current.time,
      temperature: forecast.current.temperature_2m,
      feelsLike: forecast.current.apparent_temperature,
      humidity: forecast.current.relative_humidity_2m,
      windSpeed: forecast.current.wind_speed_10m,
      description: weatherDescription[forecast.current.weather_code] ?? 'Unknown conditions',
      weatherCode: forecast.current.weather_code,
    },
    daily: forecast.daily.time.map((date, index) => ({
      date,
      high: forecast.daily.temperature_2m_max[index] ?? 0,
      low: forecast.daily.temperature_2m_min[index] ?? 0,
      description:
        weatherDescription[forecast.daily.weather_code[index] ?? 0] ?? 'Unknown conditions',
      weatherCode: forecast.daily.weather_code[index] ?? 0,
      sunrise: forecast.daily.sunrise[index] ?? '',
      sunset: forecast.daily.sunset[index] ?? '',
    })),
  };
}
