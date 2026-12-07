import { useCallback, useEffect, useRef, useState } from 'react';
import { getForecast } from './weather-api.js';

const defaultCity = {
  name: 'Ureña',
  region: 'Estado Tachira',
  country: 'Venezuela',
  latitude: 7.9187,
  longitude: -72.4430,
};
const storageKey = 'cielo.preferences';

function readPreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    const place = saved?.city;
    const validPlace = typeof place?.name === 'string' && place.name.trim()
      && Number.isFinite(place.latitude) && Math.abs(place.latitude) <= 90
      && Number.isFinite(place.longitude) && Math.abs(place.longitude) <= 180;
    return { city: validPlace ? place : defaultCity, unit: saved?.unit === 'F' ? 'F' : 'C' };
  } catch {
    return { city: defaultCity, unit: 'C' };
  }
}

export function useWeather() {
  const [preferences, setPreferences] = useState(readPreferences);
  const initialPreferences = useRef(preferences);
  const [weather, setWeather] = useState(null);
  const [forecastState, setForecastState] = useState({
    kind: 'loading', message: `Cargando el pronóstico de ${preferences.city.name}…`,
  });
  const [locationState, setLocationState] = useState(null);
  const request = useRef(null);
  const locationAttempt = useRef(0);

  useEffect(() => {
    if (preferences === initialPreferences.current) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(preferences));
    } catch {
      // Las preferencias siguen disponibles durante esta visita.
    }
  }, [preferences]);

  const loadWeather = useCallback(async (place, remember = false) => {
    locationAttempt.current++;
    setLocationState(null);
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setForecastState({ kind: 'loading', message: `Cargando el pronóstico de ${place.name}…` });

    try {
      const forecast = await getForecast(place, { signal: controller.signal });
      if (request.current !== controller) return;
      setWeather({ place, forecast });
      if (remember) setPreferences((previous) => ({ ...previous, city: place }));
      setForecastState(null);
    } catch (error) {
      if (request.current !== controller || error.name === 'AbortError') return;
      setForecastState({
        kind: 'error',
        message: 'No pudimos cargar el pronóstico. Comprueba tu conexión e inténtalo de nuevo.',
        failedPlace: { place, remember },
      });
    } finally {
      if (request.current === controller) request.current = null;
    }
  }, []);

  useEffect(() => {
    loadWeather(initialPreferences.current.city);
    return () => {
      locationAttempt.current++;
      request.current?.abort();
      request.current = null;
    };
  }, [loadWeather]);

  function locate() {
    if (locationState?.kind === 'loading') return;
    if (!navigator.geolocation || !window.isSecureContext) {
      setLocationState({ kind: 'error', message: 'La ubicación requiere abrir la app desde localhost o HTTPS.' });
      return;
    }

    const attempt = ++locationAttempt.current;
    setLocationState({ kind: 'loading', message: 'Obteniendo tu ubicación…' });
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      if (attempt !== locationAttempt.current) return;
      const { latitude, longitude } = coords;
      loadWeather({ name: 'Mi ubicación', latitude, longitude });
    }, (error) => {
      if (attempt !== locationAttempt.current) return;
      const message = error.code === 1
        ? 'El navegador no permitió el acceso a tu ubicación. Puedes buscar tu ciudad.'
        : 'No pudimos obtener tu ubicación. Inténtalo de nuevo o busca tu ciudad.';
      setLocationState({ kind: 'error', message });
    }, { timeout: 10000, maximumAge: 300000 });
  }

  function retry() {
    if (forecastState?.failedPlace) {
      const { place, remember } = forecastState.failedPlace;
      loadWeather(place, remember);
    }
  }

  function changeUnit(unit) {
    setPreferences((previous) => previous.unit === unit ? previous : { ...previous, unit });
  }

  return {
    weather,
    unit: preferences.unit,
    forecastState,
    locationState,
    loadWeather,
    locate,
    retry,
    changeUnit,
  };
}
