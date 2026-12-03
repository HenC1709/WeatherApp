(function () {
  const byId = (id) => document.getElementById(id);
  const icon = window.WeatherIcons.render;
  const format = window.WeatherFormat;
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const escape = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => entities[character]);

  function placeRegion(place) {
    const parts = [place.name, place.region, place.country]
      .filter((part) => typeof part === 'string').map((part) => part.trim()).filter(Boolean);
    const unique = new Set(parts);
    return [...unique].slice(1).join(', ');
  }

  function measure(value, unit, decimals = 0) {
    return Number.isFinite(value) ? `${format.number(value, decimals)}${unit}` : '—';
  }

  function renderCurrent(place, current, daily, unit) {
    const condition = format.condition(current.weather_code, current.is_day !== 0);
    const region = placeRegion(place);
    const temperature = format.temperature(current.temperature_2m, unit);
    const unitLabel = Number.isFinite(current.temperature_2m) ? (unit === 'F' ? 'F' : 'C') : '';
    const panel = byId('current-weather');
    panel.closest('.current-card').dataset.light = current.is_day === 0 ? 'night' : 'day';
    panel.innerHTML = `
      <div class="current-location">
        <time class="current-date" datetime="${escape(current.time)}">${escape(format.date(current.time))}</time>
        <h2 class="current-city">${escape(place.name)}</h2>
        ${region ? `<p class="current-region">${icon('pin')} ${escape(region)}</p>` : ''}
      </div>
      <div class="current-art">${icon(condition.icon)}<p>${escape(condition.label)}</p></div>
      <div class="current-readings">
        <p class="current-temperature">${temperature}<span class="current-unit">${unitLabel}</span></p>
        <dl class="current-stats">
          <div><dt>Sensación</dt><dd>${format.temperature(current.apparent_temperature, unit)}</dd></div>
          <div><dt>Mínima</dt><dd>${format.temperature(daily.temperature_2m_min[0], unit)}</dd></div>
          <div><dt>Máxima</dt><dd>${format.temperature(daily.temperature_2m_max[0], unit)}</dd></div>
        </dl>
      </div>`;
  }

  function temperatureRange(daily) {
    const temperatures = [...daily.temperature_2m_min, ...daily.temperature_2m_max].filter(Number.isFinite);
    const min = temperatures.length ? Math.min(...temperatures) : 0;
    const span = temperatures.length ? Math.max(Math.max(...temperatures) - min, 1) : 1;
    return { min, span };
  }

  function renderDaily(daily, unit) {
    const range = temperatureRange(daily);
    byId('daily-forecast').innerHTML = daily.time.map((day, index) => {
      const condition = format.condition(daily.weather_code[index]);
      const description = escape(condition.label);
      const low = daily.temperature_2m_min[index];
      const high = daily.temperature_2m_max[index];
      const left = Number.isFinite(low) ? ((low - range.min) / range.span) * 100 : 0;
      const width = Number.isFinite(high) && Number.isFinite(low) ? ((high - low) / range.span) * 100 : 0;
      const weekday = index === 0 ? 'Hoy' : format.date(day, { weekday: 'long' });
      return `<div class="daily-row">
        <time class="daily-day" datetime="${escape(day)}">${escape(weekday)}</time>
        ${icon(condition.icon)}<span class="daily-condition" title="${description}">${description}</span>
        <span class="daily-low"><span class="sr-only">Mínima </span>${format.temperature(low, unit)}</span>
        <span class="daily-range" aria-hidden="true"><span style="--range-left:${left}%;--range-width:${width}%"></span></span>
        <span class="daily-high"><span class="sr-only">Máxima </span>${format.temperature(high, unit)}</span>
      </div>`;
    }).join('');
  }

  function renderHighlights(current, daily) {
    const direction = format.windDirection(current.wind_direction_10m);
    const period = Number.isFinite(current.interval) ? `Últimos ${current.interval / 60} min` : 'Acumulación reciente';
    const readings = [
      ['humidity', 'Humedad', measure(current.relative_humidity_2m, '%'), 'Humedad relativa'],
      ['wind', 'Viento', measure(current.wind_speed_10m, ' km/h'), `Dirección ${direction}`],
      ['pressure', 'Presión', measure(current.surface_pressure, ' hPa'), 'Presión en superficie'],
      ['uv', 'Índice UV', format.number(daily.uv_index_max[0], 1), 'Máximo de hoy'],
      ['droplets', 'Precipitación', measure(current.precipitation, ' mm', 1), period],
      ['sunrise', 'Amanecer', format.time(daily.sunrise[0]), `Atardecer ${format.time(daily.sunset[0])}`],
    ];
    byId('weather-highlights').innerHTML = readings.map(([symbol, label, value, hint]) => `
      <div class="highlight-item">
        <p class="highlight-label">${icon(symbol)} ${label}</p>
        <p class="highlight-value">${escape(value)}</p>
        <p class="highlight-note">${escape(hint)}</p>
      </div>`).join('');
  }

  function setLoading(isLoading) {
    const content = byId('weather-content');
    content.setAttribute('aria-busy', String(isLoading));
    content.classList.toggle('is-loading', isLoading);
  }

  function setMessage(id, message, kind, showIcon = false) {
    const element = byId(id);
    element.dataset.kind = kind;
    element.hidden = !message;
    element.innerHTML = message && showIcon ? `${icon(kind === 'error' ? 'warning' : 'info')} <span>${escape(message)}</span>` : '';
    if (!showIcon) element.textContent = message;
  }

  function renderSuggestions(places, activeIndex = -1) {
    const list = byId('city-suggestions');
    list.hidden = !places.length;
    list.innerHTML = places.map((place, index) => {
      const region = placeRegion(place);
      return `<li role="presentation">
        <button class="suggestion-button" id="city-option-${index}" data-index="${index}" type="button"
          role="option" aria-selected="${index === activeIndex}" tabindex="-1">
          ${icon('pin')} <span><strong class="suggestion-name">${escape(place.name)}</strong>
          ${region ? `<span class="suggestion-region">${escape(region)}</span>` : ''}</span>
        </button>
      </li>`;
    }).join('');
  }

  function render(place, forecast, unit) {
    renderCurrent(place, forecast.current, forecast.daily, unit);
    window.HourlyChart.render(forecast.hourly, forecast.current, unit);
    renderDaily(forecast.daily, unit);
    renderHighlights(forecast.current, forecast.daily);
  }

  window.WeatherView = {
    render,
    renderSuggestions,
    setLoading,
    setStatus: (message = '', kind = 'info') => setMessage('weather-status', message, kind, true),
    setSearchStatus: (message = '', kind = 'info') => setMessage('search-status', message, kind),
  };
})();
