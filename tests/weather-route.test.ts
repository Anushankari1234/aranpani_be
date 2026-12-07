import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { GET } from '../src/app/api/weather/route';

type FetchMock = (input: string | URL | Request) => Promise<Response>;

const originalFetch = globalThis.fetch;

const geocodingPayload = {
  results: [
    {
      name: 'Lisbon',
      latitude: 38.72,
      longitude: -9.14,
      country: 'Portugal',
      admin1: 'Lisbon',
    },
  ],
};

const forecastPayload = {
  timezone: 'Europe/Lisbon',
  current: {
    time: '2026-12-07T12:00',
    temperature_2m: 18,
    apparent_temperature: 18.5,
    relative_humidity_2m: 65,
    wind_speed_10m: 12,
    weather_code: 1,
  },
  daily: {
    time: ['2026-12-07'],
    weather_code: [1],
    temperature_2m_max: [20],
    temperature_2m_min: [12],
    sunrise: ['2026-12-07T07:30'],
    sunset: ['2026-12-07T17:15'],
  },
};

function jsonResponse(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

function installWeatherFetch(options: { unknownCity?: boolean; providerError?: boolean } = {}) {
  globalThis.fetch = (async (input) => {
    const url = new URL(input.toString());
    if (options.providerError) return jsonResponse({ error: 'upstream failure' }, 503);
    if (url.hostname === 'geocoding-api.open-meteo.com') {
      return jsonResponse(options.unknownCity ? { results: [] } : geocodingPayload);
    }
    return jsonResponse(forecastPayload);
  }) as FetchMock;
}

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe('GET /api/weather', () => {
  it('returns normalized weather for a valid public request', async () => {
    installWeatherFetch();

    const response = await GET(new Request('https://weather.test/api/weather?city=Lisbon'));
    const payload = (await response.json()) as {
      location: { name: string };
      current: { temperature: number };
    };

    assert.equal(response.status, 200);
    assert.equal(payload.location.name, 'Lisbon');
    assert.equal(payload.current.temperature, 18);
    assert.equal(response.headers.get('set-cookie'), null);
  });

  it('rejects a search that is too short before calling the provider', async () => {
    let fetchCalled = false;
    globalThis.fetch = (async () => {
      fetchCalled = true;
      return jsonResponse({});
    }) as FetchMock;

    const response = await GET(new Request('https://weather.test/api/weather?city=L'));
    const payload = (await response.json()) as { error: string };

    assert.equal(response.status, 400);
    assert.match(payload.error, /at least 2 characters/);
    assert.equal(fetchCalled, false);
  });

  it('returns a not-found rejection for an unknown city', async () => {
    installWeatherFetch({ unknownCity: true });

    const response = await GET(new Request('https://weather.test/api/weather?city=Atlantis'));
    const payload = (await response.json()) as { error: string };

    assert.equal(response.status, 404);
    assert.match(payload.error, /couldn't find weather/);
  });

  it('returns a provider error when the upstream service fails', async () => {
    installWeatherFetch({ providerError: true });

    const response = await GET(new Request('https://weather.test/api/weather?city=Lisbon'));
    const payload = (await response.json()) as { error: string };

    assert.equal(response.status, 502);
    assert.match(payload.error, /temporarily unavailable/);
  });

  it('stays stateless across repeated public requests', async () => {
    installWeatherFetch();

    const firstResponse = await GET(new Request('https://weather.test/api/weather?city=Lisbon'));
    const secondResponse = await GET(new Request('https://weather.test/api/weather?city=Lisbon'));

    assert.equal(firstResponse.status, 200);
    assert.equal(secondResponse.status, 200);
    assert.equal(firstResponse.headers.get('set-cookie'), null);
    assert.equal(secondResponse.headers.get('set-cookie'), null);
  });
});
