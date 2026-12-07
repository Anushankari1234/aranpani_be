import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getWeatherReport } from '@/lib/weather';

const querySchema = z.object({
  city: z
    .string()
    .trim()
    .min(2, 'Enter at least 2 characters.')
    .max(80, 'Keep the search under 80 characters.'),
});

export async function GET(request: Request) {
  const city = new URL(request.url).searchParams.get('city') ?? '';
  const parsedQuery = querySchema.safeParse({ city });

  if (!parsedQuery.success) {
    return NextResponse.json(
      { error: parsedQuery.error.issues[0]?.message ?? 'Enter a city name.' },
      { status: 400 }
    );
  }

  try {
    const weather = await getWeatherReport(parsedQuery.data.city);
    if (!weather) {
      return NextResponse.json(
        { error: `We couldn't find weather for “${parsedQuery.data.city}”.` },
        { status: 404 }
      );
    }
    return NextResponse.json(weather);
  } catch (error) {
    console.error('Weather lookup failed', error);
    return NextResponse.json(
      { error: 'Weather data is temporarily unavailable. Try again shortly.' },
      { status: 502 }
    );
  }
}
