import { useState, useEffect, useCallback } from 'react';
import { translations } from './utils/translations.js';
import { getWeatherBackground, getAqiLabel } from './utils/helpers.js';

const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY || 'YOUR_API_KEY_HERE';
const BASE = 'https://api.openweathermap.org/data/2.5';
const GEO = 'https://api.openweathermap.org/geo/1.0';

export default function App() {
  const [city, setCity] = useState('El Mansura');
  const [query, setQuery] = useState('');
  const [unit, setUnit] = useState('metric'); // metric=C, imperial=F
  const [lang, setLang] = useState('en');
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [aqi, setAqi] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const t = translations[lang];

  const fetchAll = useCallback(async (cityName) => {
    if (!API_KEY || API_KEY === 'YOUR_API_KEY_HERE') {
      setError('Please set VITE_OPENWEATHER_API_KEY in .env file');
      return;
    }
    setLoading(true); setError('');
    try {
      const geoRes = await fetch(`${GEO}/direct?q=${encodeURIComponent(cityName)}&limit=1&appid=${API_KEY}`);
      const geo = await geoRes.json();
      if (!geo || !geo.length) throw new Error('not found');
      const { lat, lon, name, country } = geo[0];

      const apiLang = lang === 'te' ? 'en' : lang; // OWM doesn't support telugu
      const [wRes, fRes, aRes] = await Promise.all([
        fetch(`${BASE}/weather?lat=${lat}&lon=${lon}&units=${unit}&lang=${apiLang}&appid=${API_KEY}`),
        fetch(`${BASE}/forecast?lat=${lat}&lon=${lon}&units=${unit}&lang=${apiLang}&appid=${API_KEY}`),
        fetch(`${BASE}/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`)
      ]);
      const w = await wRes.json();
      const f = await fRes.json();
      const a = await aRes.json();
      w.displayName = `${name}, ${country}`;
      setWeather(w); setForecast(f); setAqi(a);
    } catch (e) {
      setError(t.error);
    } finally { setLoading(false); }
  }, [unit, lang, t.error]);

  useEffect(() => { fetchAll(city); /* eslint-disable-next-line */ }, [unit, lang]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) { setCity(query.trim()); fetchAll(query.trim()); setQuery(''); }
  };

  const bg = weather ? getWeatherBackground(weather.weather?.[0]?.main) : 'linear-gradient(135deg,#1e3c72,#2a5298)';
  const unitSymbol = unit === 'metric' ? '°C' : '°F';
  const speedUnit = unit === 'metric' ? 'm/s' : 'mph';

  const dailyForecast = forecast?.list?.filter((_, i) => i % 8 === 0).slice(0, 5) || [];

  return (
    <div className="app" style={{ background: bg }}>
      <div className="header">
        <form className="search-box" onSubmit={handleSearch}>
          <input placeholder={t.search} value={query} onChange={(e) => setQuery(e.target.value)} />
          <button type="submit">{t.searchBtn}</button>
        </form>
        <div className="controls">
          <button className={unit === 'metric' ? 'active' : ''} onClick={() => setUnit('metric')}>°C</button>
          <button className={unit === 'imperial' ? 'active' : ''} onClick={() => setUnit('imperial')}>°F</button>
          <select value={lang} onChange={(e) => setLang(e.target.value)}>
            <option value="en">English</option>
            <option value="hi">हिन्दी</option>
            <option value="te">తెలుగు</option>
          </select>
        </div>
      </div>

      {loading && <div className="loading">{t.loading}</div>}
      {error && <div className="error">{error}</div>}

      {weather && !loading && !error && (
        <div className="grid">
          <div>
            <div className="card">
              <h3>{t.now}</h3>
              <div className="now-temp">
                {Math.round(weather.main.temp)}{unitSymbol}
                <img src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`} alt="" />
              </div>
              <div className="now-desc">{weather.weather[0].description}</div>
              <div className="now-meta">
                📅 {new Date().toLocaleDateString(lang === 'hi' ? 'hi-IN' : lang === 'te' ? 'te-IN' : 'en-US', { weekday: 'long', day: 'numeric', month: 'short' })}<br />
                📍 {weather.displayName}<br />
                🌡 {t.feelsLike}: {Math.round(weather.main.feels_like)}{unitSymbol}<br />
                💨 {t.wind}: {weather.wind.speed} {speedUnit}
              </div>
            </div>

            <div className="card" style={{ marginTop: 20 }}>
              <h3>{t.forecast}</h3>
              <div className="forecast-list">
                {dailyForecast.map((d, i) => (
                  <div className="forecast-item" key={i}>
                    <img src={`https://openweathermap.org/img/wn/${d.weather[0].icon}.png`} alt="" />
                    <span className="temp">{Math.round(d.main.temp)}{unitSymbol}</span>
                    <span className="date">{new Date(d.dt * 1000).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}</span>
                    <span className="day">{new Date(d.dt * 1000).toLocaleDateString(lang === 'hi' ? 'hi-IN' : lang === 'te' ? 'te-IN' : 'en-US', { weekday: 'long' })}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div>
            <div className="card">
              <h3>{t.todayHighlights}</h3>

              {aqi?.list?.[0] && (
                <div className="card" style={{ marginBottom: 16, background: 'rgba(255,255,255,0.05)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <span>{t.airQuality}</span>
                    <span className="badge">{getAqiLabel(aqi.list[0].main.aqi, t)}</span>
                  </div>
                  <div className="aqi-row">
                    <div style={{ fontSize: 36 }}>💨</div>
                    <div className="aqi-item"><div className="label">PM2.5</div><div className="val">{aqi.list[0].components.pm2_5.toFixed(1)}</div></div>
                    <div className="aqi-item"><div className="label">SO₂</div><div className="val">{aqi.list[0].components.so2.toFixed(2)}</div></div>
                    <div className="aqi-item"><div className="label">NO₂</div><div className="val">{aqi.list[0].components.no2.toFixed(2)}</div></div>
                    <div className="aqi-item"><div className="label">O₃</div><div className="val">{aqi.list[0].components.o3.toFixed(1)}</div></div>
                  </div>
                </div>
              )}

              <div className="card" style={{ marginBottom: 16, background: 'rgba(255,255,255,0.05)' }}>
                <div style={{ marginBottom: 16 }}>{t.sunriseSunset}</div>
                <div className="sun-row">
                  <div className="sun-item">
                    <span className="icon">☀️</span>
                    <div><div className="lbl">{t.sunrise}</div><div className="time">{new Date(weather.sys.sunrise * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div></div>
                  </div>
                  <div className="sun-item">
                    <span className="icon">🌙</span>
                    <div><div className="lbl">{t.sunset}</div><div className="time">{new Date(weather.sys.sunset * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div></div>
                  </div>
                </div>
              </div>

              <div className="highlight-grid">
                <div className="card" style={{ background: 'rgba(255,255,255,0.05)' }}>
                  <div style={{ marginBottom: 12 }}>{t.humidity}</div>
                  <div className="metric"><span style={{ fontSize: 28 }}>💧</span><span className="val">{weather.main.humidity}%</span></div>
                </div>
                <div className="card" style={{ background: 'rgba(255,255,255,0.05)' }}>
                  <div style={{ marginBottom: 12 }}>{t.pressure}</div>
                  <div className="metric"><span style={{ fontSize: 28 }}>🌊</span><span className="val">{weather.main.pressure} <small style={{ fontSize: 14, opacity: 0.7 }}>hPa</small></span></div>
                </div>
                <div className="card" style={{ background: 'rgba(255,255,255,0.05)' }}>
                  <div style={{ marginBottom: 12 }}>{t.visibility}</div>
                  <div className="metric"><span style={{ fontSize: 28 }}>👁</span><span className="val">{(weather.visibility / 1000).toFixed(1)} <small style={{ fontSize: 14, opacity: 0.7 }}>km</small></span></div>
                </div>
                <div className="card" style={{ background: 'rgba(255,255,255,0.05)' }}>
                  <div style={{ marginBottom: 12 }}>{t.wind}</div>
                  <div className="metric"><span style={{ fontSize: 28 }}>💨</span><span className="val">{weather.wind.speed} <small style={{ fontSize: 14, opacity: 0.7 }}>{speedUnit}</small></span></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
