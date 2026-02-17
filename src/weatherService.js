/**
 * Weatherstack API – follows official documentation:
 * https://docs.apilayer.com/weatherstack/docs/api-documentation
 *
 * Endpoints by plan:
 * - /current    → Free and above
 * - /historical → Standard and higher
 * - /forecast   → Professional and above
 * - /marine     → Standard and above
 * - /locations  → Standard and above (autocomplete)
 */
const ACCESS_KEY = '3d7c82ce3ce0d1288108aa08898d45aa';
const BASE = 'https://api.weatherstack.com';

async function request(endpoint, params = {}) {
  const search = new URLSearchParams({
    access_key: ACCESS_KEY,
    units: 'm',
    ...params,
  });
  const res = await fetch(`${BASE}${endpoint}?${search}`);
  const data = await res.json();
  if (data.success === false && data.error) {
    const msg = data.error.info || data.error.type || 'Request failed';
    throw new Error(msg);
  }
  if (!res.ok) throw new Error(res.statusText || 'Request failed');
  return data;
}

/**
 * Current weather – Available on: All plans
 * @param {string} query - Location: city name, ZIP, "lat,lon", or IP
 */
export async function getCurrent(query) {
  return request('/current', { query: query.trim() });
}

/**
 * Historical weather – Available on: Standard Plan and higher
 * @param {string} query - Location
 * @param {string} historicalDate - Single date YYYY-MM-DD
 * @param {boolean} hourly - Return hourly breakdown (default false)
 * @param {number} interval - 1, 3, 6, 12, 24 when hourly=1
 */
export async function getHistorical(query, historicalDate, hourly = 0, interval) {
  const params = { query: query.trim(), historical_date: historicalDate };
  if (hourly) params.hourly = '1';
  if (interval != null) params.interval = String(interval);
  return request('/historical', params);
}

/**
 * Historical time-series – Standard and higher (max 60 days)
 */
export async function getHistoricalRange(query, startDate, endDate, hourly = 0, interval) {
  const params = {
    query: query.trim(),
    historical_date_start: startDate,
    historical_date_end: endDate,
  };
  if (hourly) params.hourly = '1';
  if (interval != null) params.interval = String(interval);
  return request('/historical', params);
}

/**
 * Forecast – Available on: Professional Plan and above (up to 14 days)
 * @param {string} query - Location
 * @param {number} forecastDays - 1 to 14
 * @param {boolean} hourly - Hourly breakdown
 * @param {number} interval - 1, 3, 6, 12, 24 when hourly=1
 */
export async function getForecast(query, forecastDays = 7, hourly = 0, interval) {
  const params = { query: query.trim(), forecast_days: String(forecastDays) };
  if (hourly) params.hourly = '1';
  if (interval != null) params.interval = String(interval);
  return request('/forecast', params);
}

/**
 * Marine weather – Available on: Standard and above
 * @param {string} query - Coordinates as "lat,lon" (e.g. "40.7831,-73.9712")
 */
export async function getMarine(query) {
  return request('/marine', { query: query.trim() });
}

/**
 * Location autocomplete – Available on: Standard and above
 * @param {string} query - Partial city/region name, ZIP, or IP
 */
export async function getLocations(query) {
  return request('/locations', { query: query.trim() });
}

/** US-EPA Air Quality Index labels (from current.air_quality) */
export const EPA_INDEX_LABELS = {
  1: 'Good',
  2: 'Moderate',
  3: 'Unhealthy for sensitive group',
  4: 'Unhealthy',
  5: 'Very Unhealthy',
  6: 'Hazardous',
};
