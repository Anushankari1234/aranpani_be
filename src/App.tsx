import { useMemo, useState } from 'react'
import './App.css'

type Weather = {
  city: string
  country: string
  temperature: number
  feelsLike: number
  condition: string
  high: number
  low: number
  humidity: number
  wind: number
  visibility: number
  pressure: number
  forecast: { day: string; icon: string; high: number; low: number }[]
}

const weatherByCity: Record<string, Weather> = {
  'san francisco': {
    city: 'San Francisco', country: 'United States', temperature: 18, feelsLike: 18,
    condition: 'Partly cloudy', high: 21, low: 14, humidity: 64, wind: 12, visibility: 16, pressure: 1018,
    forecast: [
      { day: 'Today', icon: '⛅', high: 21, low: 14 }, { day: 'Tue', icon: '☀️', high: 22, low: 15 },
      { day: 'Wed', icon: '🌤️', high: 20, low: 14 }, { day: 'Thu', icon: '🌧️', high: 17, low: 13 },
      { day: 'Fri', icon: '🌦️', high: 19, low: 14 },
    ],
  },
  london: {
    city: 'London', country: 'United Kingdom', temperature: 13, feelsLike: 12,
    condition: 'Light rain', high: 16, low: 10, humidity: 78, wind: 15, visibility: 9, pressure: 1008,
    forecast: [
      { day: 'Today', icon: '🌧️', high: 16, low: 10 }, { day: 'Tue', icon: '🌦️', high: 17, low: 11 },
      { day: 'Wed', icon: '☁️', high: 15, low: 9 }, { day: 'Thu', icon: '🌧️', high: 14, low: 8 },
      { day: 'Fri', icon: '⛅', high: 17, low: 10 },
    ],
  },
  tokyo: {
    city: 'Tokyo', country: 'Japan', temperature: 24, feelsLike: 25,
    condition: 'Clear sky', high: 27, low: 19, humidity: 52, wind: 9, visibility: 18, pressure: 1015,
    forecast: [
      { day: 'Today', icon: '☀️', high: 27, low: 19 }, { day: 'Tue', icon: '☀️', high: 28, low: 20 },
      { day: 'Wed', icon: '🌤️', high: 26, low: 19 }, { day: 'Thu', icon: '☁️', high: 24, low: 18 },
      { day: 'Fri', icon: '🌦️', high: 23, low: 17 },
    ],
  },
}

const defaultWeather = weatherByCity['san francisco']

function App() {
  const [choice, setChoice] = useState<'question' | 'weather' | 'todo'>('question')
  const [query, setQuery] = useState('')
  const [activeCity, setActiveCity] = useState(defaultWeather)
  const [error, setError] = useState('')

  const suggestions = useMemo(() => Object.values(weatherByCity).filter((weather) =>
    weather.city.toLowerCase().includes(query.toLowerCase().trim()),
  ), [query])

  function selectCity(weather: Weather) {
    setActiveCity(weather)
    setQuery('')
    setError('')
  }

  function search(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const match = suggestions[0]
    if (match) selectCity(match)
    else setError('Try San Francisco, London, or Tokyo.')
  }

  if (choice === 'question') {
    return (
      <main className="choice-page">
        <div className="choice-glow" aria-hidden="true" />
        <div className="choice-content">
          <div className="brand"><span className="brand-mark">☼</span> daymark</div>
          <p className="eyebrow">A little help getting started</p>
          <h1>What would you like<br />to build today?</h1>
          <p className="choice-copy">Choose a direction and we’ll set up a focused space for it.</p>
          <div className="choice-grid">
            <button className="choice-card weather-choice" onClick={() => setChoice('weather')}>
              <span className="choice-icon">☀️</span>
              <span><strong>Weather app</strong><small>See what the sky has in store</small></span>
              <span className="arrow" aria-hidden="true">↗</span>
            </button>
            <button className="choice-card todo-choice" onClick={() => setChoice('todo')}>
              <span className="choice-icon">✓</span>
              <span><strong>Todo app</strong><small>Organize your day, one task at a time</small></span>
              <span className="arrow" aria-hidden="true">↗</span>
            </button>
          </div>
          <p className="choice-note">You can always switch directions later.</p>
        </div>
      </main>
    )
  }

  if (choice === 'todo') {
    return (
      <main className="placeholder-page">
        <div className="brand"><span className="brand-mark">☼</span> daymark</div>
        <div className="placeholder-card">
          <span className="placeholder-icon">✓</span>
          <p className="eyebrow">Coming next</p>
          <h1>Your todo space is<br />almost ready.</h1>
          <p>We’re keeping this first step focused on weather. Head back to choose the weather app, or check back when your task list is ready.</p>
          <button className="text-button" onClick={() => setChoice('question')}>← Back to choices</button>
        </div>
      </main>
    )
  }

  return (
    <main className="weather-page">
      <header className="topbar">
        <button className="brand brand-button" onClick={() => setChoice('question')}><span className="brand-mark">☼</span> daymark</button>
        <div className="topbar-meta"><span className="live-dot" /> Live weather <span className="divider" /> Updated just now</div>
        <button className="icon-button" aria-label="Open settings">•••</button>
      </header>
      <section className="weather-shell">
        <div className="weather-heading">
          <div><p className="eyebrow">Your forecast</p><h1>Good morning, <em>explorer.</em></h1></div>
          <form className="search" onSubmit={search}>
            <label className="sr-only" htmlFor="city-search">Search a city</label>
            <span aria-hidden="true">⌕</span>
            <input id="city-search" value={query} onChange={(event) => { setQuery(event.target.value); setError('') }} placeholder="Search a city..." />
            {query && suggestions.length > 0 && <div className="suggestions">{suggestions.map((weather) => <button type="button" key={weather.city} onClick={() => selectCity(weather)}>{weather.city}<small>{weather.country}</small></button>)}</div>}
          </form>
        </div>
        {error && <p className="search-error" role="alert">{error}</p>}
        <section className="current-card">
          <div className="current-location"><span className="location-pin">⌖</span><span>{activeCity.city}</span><small>{activeCity.country}</small></div>
          <div className="current-main"><div className="sun-illustration" aria-hidden="true">☀</div><div><div className="temperature">{activeCity.temperature}<sup>°</sup></div><p>{activeCity.condition}</p></div></div>
          <div className="current-details"><div><span>Feels like</span><strong>{activeCity.feelsLike}°</strong></div><div><span>High / low</span><strong>{activeCity.high}° / {activeCity.low}°</strong></div></div>
        </section>
        <div className="section-heading"><h2>5-day forecast</h2><span>°C <b>°F</b></span></div>
        <section className="forecast-grid" aria-label="Five day forecast">{activeCity.forecast.map((day, index) => <article className={`forecast-day ${index === 0 ? 'today' : ''}`} key={day.day}><span>{day.day}</span><strong aria-label={`${day.day} weather`}>{day.icon}</strong><div><b>{day.high}°</b><small>{day.low}°</small></div></article>)}</section>
        <section className="insights"><div className="section-heading"><h2>Today’s details</h2><span>More about {activeCity.city}</span></div><div className="insight-grid"><div className="insight"><span className="insight-icon">💧</span><div><small>Humidity</small><strong>{activeCity.humidity}%</strong></div><span className="progress"><i style={{ width: `${activeCity.humidity}%` }} /></span></div><div className="insight"><span className="insight-icon">≋</span><div><small>Wind</small><strong>{activeCity.wind} km/h</strong></div><span className="direction">NW</span></div><div className="insight"><span className="insight-icon">◌</span><div><small>Visibility</small><strong>{activeCity.visibility} km</strong></div></div><div className="insight"><span className="insight-icon">⌁</span><div><small>Pressure</small><strong>{activeCity.pressure} hPa</strong></div></div></div></section>
      </section>
      <footer>Made for looking up, looking out, and stepping outside <span>✦</span></footer>
    </main>
  )
}

export default App
