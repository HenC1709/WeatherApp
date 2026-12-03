(() => {
  "use strict";

  const defaultCity = {
    name: "Caracas",
    region: "Distrito Capital",
    country: "Venezuela",
    latitude: 10.48801,
    longitude: -66.87919,
  };

  const storageKey = "cielo.preferences";
  const view = window.WeatherView;
  const weatherContent = document.querySelector("#weather-content");
  const dashboardDate = document.querySelector("#dashboard-date");
  const localTime = document.querySelector("#local-time");
  const locationButton = document.querySelector("#locate");
  const retryButton = document.querySelector("#retry");
  const unitButtons = document.querySelectorAll("[data-unit]");

  let { city, unit } = readPreferences();
  let weather;
  let forecastRequest;
  let failedPlace;
  let locationAttempt = 0;

  function readPreferences() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      const place = saved?.city;
      const validPlace = typeof place?.name === "string" && place.name.trim()
        && Number.isFinite(place.latitude) && Math.abs(place.latitude) <= 90
        && Number.isFinite(place.longitude) && Math.abs(place.longitude) <= 180;
      return { city: validPlace ? place : defaultCity, unit: saved?.unit === "F" ? "F" : "C" };
    } catch {
      return { city: defaultCity, unit: "C" };
    }
  }

  function savePreferences() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ city, unit }));
    } catch {
      // Las preferencias siguen disponibles durante esta visita.
    }
  }

  function updateUnitButtons() {
    unitButtons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.unit === unit));
    });
  }

  function renderWeather() {
    if (!weather) return;
    view.render(weather.place, weather.forecast, unit);
    const time = window.WeatherFormat.time(weather.forecast.current.time);
    localTime.textContent = `Datos de las ${time} · hora local`;
    dashboardDate.hidden = time === "—";
    weatherContent.hidden = false;
  }

  async function loadWeather(place, remember = false) {
    locationAttempt++;
    locationButton.disabled = false;
    forecastRequest?.abort();
    const request = new AbortController();
    forecastRequest = request;
    failedPlace = undefined;
    retryButton.hidden = true;
    view.setStatus(`Cargando el pronóstico de ${place.name}…`);
    view.setLoading(true);

    try {
      const forecast = await window.WeatherApi.getForecast(place, { signal: request.signal });
      if (forecastRequest !== request) return;
      weather = { place, forecast };
      renderWeather();
      if (remember) {
        city = place;
        savePreferences();
      }
      view.setStatus("");
    } catch (error) {
      if (forecastRequest !== request || error.name === "AbortError") return;
      failedPlace = { place, remember };
      retryButton.hidden = false;
      view.setStatus("No pudimos cargar el pronóstico. Comprueba tu conexión e inténtalo de nuevo.", "error");
    } finally {
      if (forecastRequest === request) {
        forecastRequest = undefined;
        view.setLoading(false);
      }
    }
  }

  function useLocation() {
    if (!navigator.geolocation || !window.isSecureContext) {
      view.setStatus("La ubicación requiere abrir la app desde localhost o HTTPS.", "error");
      return;
    }

    const attempt = ++locationAttempt;
    locationButton.disabled = true;
    view.setStatus("Obteniendo tu ubicación…");

    navigator.geolocation.getCurrentPosition(({ coords }) => {
      if (attempt !== locationAttempt) return;
      const { latitude, longitude } = coords;
      loadWeather({ name: "Mi ubicación", latitude, longitude });
    }, (error) => {
      if (attempt !== locationAttempt) return;
      locationButton.disabled = false;
      const message = error.code === 1
        ? "El navegador no permitió el acceso a tu ubicación. Puedes buscar tu ciudad."
        : "No pudimos obtener tu ubicación. Inténtalo de nuevo o busca tu ciudad.";
      view.setStatus(message, "error");
    }, { timeout: 10000, maximumAge: 300000 });
  }

  unitButtons.forEach((button) => button.addEventListener("click", () => {
    if (unit === button.dataset.unit) return;
    unit = button.dataset.unit;
    updateUnitButtons();
    savePreferences();
    renderWeather();
  }));

  retryButton.addEventListener("click", () => {
    if (failedPlace) loadWeather(failedPlace.place, failedPlace.remember);
  });
  locationButton.addEventListener("click", useLocation);

  window.WeatherIcons.hydrate();
  window.CitySearch.init((place) => loadWeather(place, true));
  updateUnitButtons();
  loadWeather(city);
})();
