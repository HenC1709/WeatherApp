(() => {
  'use strict';

  const searchEndpoint = 'https://geocoding-api.open-meteo.com/v1/search';
  const forecastEndpoint = 'https://api.open-meteo.com/v1/forecast';
  const currentFields = [
    'temperature_2m', 'relative_humidity_2m', 'apparent_temperature', 'is_day',
    'precipitation', 'weather_code', 'wind_speed_10m', 'wind_direction_10m',
    'surface_pressure'
  ];
  const hourlyFields = [
    'temperature_2m', 'weather_code', 'precipitation_probability', 'is_day'
  ];
  const dailyFields = [
    'weather_code', 'temperature_2m_max', 'temperature_2m_min', 'sunrise',
    'sunset', 'uv_index_max'
  ];

  async function request(endpoint, params, signal) {
    const url = new URL(endpoint);
    url.search = new URLSearchParams(params);

    const timeout = AbortSignal.timeout(12000);
    const requestSignal = signal ? AbortSignal.any([signal, timeout]) : timeout;
    const response = await fetch(url, { signal: requestSignal });
    if (!response.ok) {
      throw new Error(`Open-Meteo respondió con el código ${response.status}.`);
    }

    const data = await response.json();
    if (data.error) {
      throw new Error('Open-Meteo no pudo procesar la consulta.');
    }

    return data;
  }

  async function searchCities(query, { signal } = {}) {
    const name = query.trim();
    if (name.length < 2) return [];

    const data = await request(searchEndpoint, {
      name,
      count: 6,
      language: 'es',
      format: 'json'
    }, signal);

    return (data.results ?? []).map((city) => ({
      name: city.name,
      region: city.admin1 ?? '',
      country: city.country ?? '',
      latitude: city.latitude,
      longitude: city.longitude
    }));
  }

  async function getForecast(place, { signal } = {}) {
    const data = await request(forecastEndpoint, {
      latitude: place.latitude,
      longitude: place.longitude,
      current: currentFields.join(','),
      hourly: hourlyFields.join(','),
      daily: dailyFields.join(','),
      timezone: 'auto',
      forecast_days: 7,
      temperature_unit: 'celsius',
      wind_speed_unit: 'kmh',
      precipitation_unit: 'mm'
    }, signal);

    if (!data.current?.time || !data.hourly?.time?.length || !data.daily?.time?.length) {
      throw new Error('El pronóstico recibido está incompleto.');
    }

    return data;
  }

  window.WeatherApi = { searchCities, getForecast };
})();
