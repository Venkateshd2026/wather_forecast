import { useState, useCallback } from 'react';
import {
  Cloud,
  Calendar,
  History,
  Wind,
  Layers,
  Search,
  Sun,
  Droplets,
  Gauge,
  Eye,
  Thermometer,
  AlertCircle,
  MapPin,
  Anchor,
} from 'lucide-react';
import {
  getCurrent,
  getHistorical,
  getHistoricalRange,
  getForecast,
  getMarine,
  getLocations,
  EPA_INDEX_LABELS,
} from './weatherService';
import './weather.css';

const DOCS_URL = 'https://docs.apilayer.com/weatherstack/docs/api-documentation';

const TABS = [
  { id: 'current', label: 'Current Weather', icon: Cloud },
  { id: 'forecast', label: 'Forecast', icon: Calendar },
  { id: 'history', label: 'History', icon: History },
  { id: 'marine', label: 'Marine', icon: Anchor },
  { id: 'locations', label: 'Locations', icon: MapPin },
  { id: 'all', label: 'All Features', icon: Layers },
];

function formatHour(timeStr) {
  const n = parseInt(timeStr, 10);
  const h = Math.floor(n / 100) % 24;
  return `${h}:00`;
}

export default function App() {
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState('current');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentData, setCurrentData] = useState(null);
  const [forecastData, setForecastData] = useState(null);
  const [historyData, setHistoryData] = useState(null);
  const [historyDate, setHistoryDate] = useState('');
  const [historyStart, setHistoryStart] = useState('');
  const [historyEnd, setHistoryEnd] = useState('');
  const [historyHourly, setHistoryHourly] = useState(false);
  const [marineData, setMarineData] = useState(null);
  const [locationsData, setLocationsData] = useState(null);
  const [locationsQuery, setLocationsQuery] = useState('');
  const [forecastDays, setForecastDays] = useState(7);

  const runCurrent = useCallback(async () => {
    if (!query.trim()) {
      setError('Enter a location (city, ZIP, or lat,lon).');
      return;
    }
    setError('');
    setLoading(true);
    setCurrentData(null);
    try {
      const data = await getCurrent(query);
      setCurrentData(data);
    } catch (e) {
      setError(e.message || 'Request failed');
    } finally {
      setLoading(false);
    }
  }, [query]);

  const runForecast = useCallback(async () => {
    if (!query.trim()) {
      setError('Enter a location first.');
      return;
    }
    setError('');
    setLoading(true);
    setForecastData(null);
    try {
      const data = await getForecast(query, forecastDays);
      setForecastData(data);
    } catch (e) {
      setError(e.message || 'Forecast requires Professional plan.');
    } finally {
      setLoading(false);
    }
  }, [query, forecastDays]);

  const runHistory = useCallback(async () => {
    if (!query.trim()) {
      setError('Enter a location first.');
      return;
    }
    setError('');
    setLoading(true);
    setHistoryData(null);
    try {
      const data = historyStart && historyEnd
        ? await getHistoricalRange(query, historyStart, historyEnd, historyHourly ? 1 : 0)
        : await getHistorical(query, historyDate, historyHourly ? 1 : 0);
      setHistoryData(data);
    } catch (e) {
      setError(e.message || 'History requires Standard plan.');
    } finally {
      setLoading(false);
    }
  }, [query, historyDate, historyStart, historyEnd, historyHourly]);

  const runMarine = useCallback(async () => {
    const q = query.trim() || (currentData?.location && `${currentData.location.lat},${currentData.location.lon}`);
    if (!q) {
      setError('Enter coordinates (lat,lon) or search Current first.');
      return;
    }
    setError('');
    setLoading(true);
    setMarineData(null);
    try {
      const data = await getMarine(q);
      setMarineData(data);
    } catch (e) {
      setError(e.message || 'Marine requires Standard plan.');
    } finally {
      setLoading(false);
    }
  }, [query, currentData]);

  const runLocations = useCallback(async () => {
    if (!locationsQuery.trim()) {
      setError('Enter a partial location name or ZIP.');
      return;
    }
    setError('');
    setLoading(true);
    setLocationsData(null);
    try {
      const data = await getLocations(locationsQuery);
      setLocationsData(data);
    } catch (e) {
      setError(e.message || 'Locations autocomplete requires Standard plan.');
    } finally {
      setLoading(false);
    }
  }, [locationsQuery]);

  const loc = currentData?.location;
  const cur = currentData?.current;
  const air = cur?.air_quality;

  return (
    <div className="weather-app">
      <header className="weather-glass weather-header">
        <h1 className="weather-title">Weather</h1>
        <p className="weather-subtitle">
          Powered by <a href={DOCS_URL} target="_blank" rel="noopener noreferrer" className="weather-link">Weatherstack API</a> — Current, Historical, Forecast, Marine, Locations
        </p>
      </header>

      <section className="weather-glass weather-search-wrap">
        <div className="weather-search-inner">
          <Search className="weather-search-icon" />
          <input
            type="text"
            placeholder="Location: city, ZIP, or lat,lon (e.g. New York or 40.71,-74.00)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && runCurrent()}
            className="weather-input"
          />
          <button type="button" onClick={runCurrent} disabled={loading} className="weather-btn">
            {loading ? 'Loading…' : 'Current'}
          </button>
        </div>
        {error && (
          <div className="weather-error">
            <AlertCircle className="weather-error-icon" />
            {error}
          </div>
        )}
      </section>

      <nav className="weather-tabs">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            className={`weather-tab ${activeTab === id ? 'weather-tab-active' : ''}`}
            onClick={() => setActiveTab(id)}
          >
            <Icon className="weather-tab-icon" />
            {label}
          </button>
        ))}
      </nav>

      <div className="weather-content">
        {activeTab === 'current' && (
          <div className="weather-glass weather-panel">
            {currentData && loc && cur ? (
              <>
                <h2 className="weather-panel-title">{loc.name}, {loc.country}</h2>
                <div className="weather-current-hero">
                  {cur.weather_icons?.[0] && (
                    <img src={cur.weather_icons[0]} alt="" className="weather-icon" />
                  )}
                  <div>
                    <span className="weather-temp">{cur.temperature}°C</span>
                    <p className="weather-desc">{cur.weather_descriptions?.[0] || '—'}</p>
                  </div>
                </div>
                <div className="weather-grid">
                  <div className="weather-card-mini">
                    <Thermometer className="weather-card-icon" />
                    <span>Feels like</span>
                    <strong>{cur.feelslike}°C</strong>
                  </div>
                  <div className="weather-card-mini">
                    <Droplets className="weather-card-icon" />
                    <span>Humidity</span>
                    <strong>{cur.humidity}%</strong>
                  </div>
                  <div className="weather-card-mini">
                    <Gauge className="weather-card-icon" />
                    <span>Pressure</span>
                    <strong>{cur.pressure} mb</strong>
                  </div>
                  <div className="weather-card-mini">
                    <Wind className="weather-card-icon" />
                    <span>Wind</span>
                    <strong>{cur.wind_speed} km/h {cur.wind_dir && `(${cur.wind_dir})`}</strong>
                  </div>
                  <div className="weather-card-mini">
                    <Eye className="weather-card-icon" />
                    <span>Visibility</span>
                    <strong>{cur.visibility} km</strong>
                  </div>
                  <div className="weather-card-mini">
                    <Cloud className="weather-card-icon" />
                    <span>Cloud cover</span>
                    <strong>{cur.cloudcover}%</strong>
                  </div>
                </div>
                {cur.uv_index != null && (
                  <div className="weather-sun">
                    <span>UV index: <strong>{cur.uv_index}</strong></span>
                  </div>
                )}
                {cur.astro && (
                  <div className="weather-sun">
                    <Sun className="weather-card-icon" />
                    <span>Sunrise {cur.astro.sunrise}</span>
                    <span>Sunset {cur.astro.sunset}</span>
                    {cur.astro.moon_phase && <span>Moon {cur.astro.moon_phase}</span>}
                  </div>
                )}
                {air && (
                  <div className="weather-aqi">
                    <span>US-EPA Air Quality</span>
                    <strong className={`weather-aqi-value epa-${air['us-epa-index']}`}>
                      {EPA_INDEX_LABELS[Number(air['us-epa-index'])] ?? air['us-epa-index']}
                    </strong>
                  </div>
                )}
              </>
            ) : (
              <p className="weather-empty">Enter a location and click Current to see real-time weather.</p>
            )}
          </div>
        )}

        {activeTab === 'forecast' && (
          <div className="weather-glass weather-panel">
            <h2 className="weather-panel-title">Weather Forecast</h2>
            <p className="weather-hint">Professional plan: up to 14 days. Query uses same location as above.</p>
            <div className="weather-history-form">
              <input
                type="number"
                min={1}
                max={14}
                value={forecastDays}
                onChange={(e) => setForecastDays(Number(e.target.value))}
                className="weather-input weather-input-inline"
                style={{ width: '80px' }}
              />
              <span>days</span>
              <button type="button" onClick={runForecast} disabled={loading} className="weather-btn">
                {loading ? 'Loading…' : 'Get Forecast'}
              </button>
            </div>
            {forecastData?.forecast && (
              <div className="weather-forecast-list">
                {(Array.isArray(forecastData.forecast)
                  ? forecastData.forecast
                  : Object.entries(forecastData.forecast || {}).map(([date, day]) => ({ date, ...day }))
                ).map((day) => (
                  <div key={day.date} className="weather-forecast-item">
                    <span className="weather-forecast-dt">{day.date}</span>
                    <span className="weather-forecast-temp">Max {day.maxtemp}°C</span>
                    <span className="weather-forecast-temp">Min {day.mintemp}°C</span>
                    {day.condition && <span className="weather-forecast-desc">{day.condition}</span>}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'history' && (
          <div className="weather-glass weather-panel">
            <h2 className="weather-panel-title">Historical Weather</h2>
            <p className="weather-hint">Standard plan. Single date (YYYY-MM-DD) or date range (max 60 days).</p>
            <div className="weather-history-form">
              <input
                type="date"
                value={historyDate}
                onChange={(e) => setHistoryDate(e.target.value)}
                className="weather-input weather-input-inline"
              />
              <span>or range:</span>
              <input
                type="date"
                value={historyStart}
                onChange={(e) => setHistoryStart(e.target.value)}
                className="weather-input weather-input-inline"
              />
              <input
                type="date"
                value={historyEnd}
                onChange={(e) => setHistoryEnd(e.target.value)}
                className="weather-input weather-input-inline"
              />
              <label className="weather-check">
                <input
                  type="checkbox"
                  checked={historyHourly}
                  onChange={(e) => setHistoryHourly(e.target.checked)}
                />
                Hourly
              </label>
              <button type="button" onClick={runHistory} disabled={loading} className="weather-btn">
                {loading ? 'Loading…' : 'Get History'}
              </button>
            </div>
            {historyData?.historical && (
              <div className="weather-forecast-list">
                {Object.entries(historyData.historical).map(([date, day]) => (
                  <div key={date} className="weather-forecast-item">
                    <span className="weather-forecast-dt">{date}</span>
                    <span>Avg {day.avgtemp}°C</span>
                    <span>Max {day.maxtemp}°C</span>
                    <span>Min {day.mintemp}°C</span>
                    {day.hourly?.length > 0 && (
                      <div className="weather-hourly">
                        {day.hourly.slice(0, 8).map((h, i) => (
                          <span key={i}>{formatHour(h.time)}: {h.temperature}°C</span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'marine' && (
          <div className="weather-glass weather-panel">
            <h2 className="weather-panel-title">Marine Weather</h2>
            <p className="weather-hint">Standard plan. Use coordinates (lat,lon) or run Current first to use that location.</p>
            <button type="button" onClick={runMarine} disabled={loading} className="weather-btn">
              {loading ? 'Loading…' : 'Get Marine'}
            </button>
            {marineData?.marine && (
              <div className="weather-grid">
                {(Array.isArray(marineData.marine) ? marineData.marine : [marineData.marine]).map((m, i) => (
                  <div key={i} className="weather-card-mini">
                    <Anchor className="weather-card-icon" />
                    {m.wave_height != null && <><span>Wave height</span><strong>{m.wave_height}m</strong></>}
                    {m.wind_speed != null && <><span>Wind</span><strong>{m.wind_speed} km/h</strong></>}
                    {m.water_temperature != null && <><span>Water temp</span><strong>{m.water_temperature}°C</strong></>}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'locations' && (
          <div className="weather-glass weather-panel">
            <h2 className="weather-panel-title">Location Autocomplete</h2>
            <p className="weather-hint">Standard plan. Search cities, regions, ZIP codes.</p>
            <div className="weather-search-inner">
              <input
                type="text"
                placeholder="Type city or ZIP..."
                value={locationsQuery}
                onChange={(e) => setLocationsQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && runLocations()}
                className="weather-input"
              />
              <button type="button" onClick={runLocations} disabled={loading} className="weather-btn">
                {loading ? 'Loading…' : 'Search'}
              </button>
            </div>
            {(locationsData?.results || locationsData?.data) && (
              <ul className="weather-locations-list">
                {(locationsData.results || locationsData.data).map((r, i) => (
                  <li key={i}>
                    {r.name}{r.region ? `, ${r.region}` : ''} — {r.country} {r.lat != null && `(${r.lat}, ${r.lon})`}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {activeTab === 'all' && (
          <div className="weather-glass weather-panel">
            <h2 className="weather-panel-title">API Features (Weatherstack)</h2>
            <ul className="weather-features-list">
              <li><strong>/current</strong> — Real-time weather (Free). Temperature, feels like, humidity, pressure, wind, visibility, cloud cover, UV, astro, air quality.</li>
              <li><strong>/historical</strong> — Historical weather by date or date range, optional hourly (Standard+).</li>
              <li><strong>/forecast</strong> — Up to 14 days forecast (Professional+).</li>
              <li><strong>/marine</strong> — Marine weather by coordinates: wave height, wind, swell, tide (Standard+).</li>
              <li><strong>/locations</strong> — Autocomplete cities, regions, ZIPs, IPs (Standard+).</li>
            </ul>
            <p className="weather-hint">
              Query can be: city name, UK/Canada/US ZIP, <code>lat,lon</code>, or IP. See{' '}
              <a href={DOCS_URL} target="_blank" rel="noopener noreferrer" className="weather-link">documentation</a>.
            </p>
            {currentData && loc && cur && (
              <div className="weather-all-summary">
                <h3 className="weather-panel-subtitle">Current: {loc.name}</h3>
                <p>
                  {cur.weather_descriptions?.[0]}, {cur.temperature}°C, humidity {cur.humidity}%, wind {cur.wind_speed} km/h.
                  {air && ` AQI: ${EPA_INDEX_LABELS[Number(air['us-epa-index'])]}.`}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
