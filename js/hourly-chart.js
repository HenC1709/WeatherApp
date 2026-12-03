(() => {
  "use strict";

  const format = window.WeatherFormat;
  const icon = window.WeatherIcons.render;
  const maxHours = 12;
  const unitsPerColumn = 100;

  function getHours(hourly, current) {
    const currentHour = current.time?.slice(0, 13);
    const start = Math.max(0, hourly.time.findIndex((time) => time.slice(0, 13) >= currentHour));

    return hourly.time.slice(start, start + maxHours).map((time, offset) => {
      const index = start + offset;
      const isCurrent = time.slice(0, 13) === currentHour;
      const weatherCode = isCurrent ? current.weather_code : hourly.weather_code[index];
      const isDay = isCurrent ? current.is_day : hourly.is_day[index];
      return {
        time: isCurrent ? current.time : time,
        temperature: isCurrent ? current.temperature_2m : hourly.temperature_2m[index],
        precipitation: hourly.precipitation_probability[index],
        condition: format.condition(weatherCode, isDay !== 0),
        isCurrent,
      };
    });
  }

  function getPoints(hours) {
    const temperatures = hours.map((hour) => hour.temperature).filter(Number.isFinite);
    if (!temperatures.length) return hours.map(() => null);

    const low = Math.min(...temperatures);
    const high = Math.max(...temperatures);
    const middle = (high + low) / 2;
    const span = Math.max(high - low, 4);

    return hours.map(({ temperature }, index) => Number.isFinite(temperature) ? {
      x: (index + 0.5) * unitsPerColumn,
      y: 50 - ((temperature - middle) / span) * 72,
    } : null);
  }

  function getSegments(points) {
    const segments = [];
    let segment = [];

    for (const point of points) {
      if (point) {
        segment.push(point);
      } else {
        if (segment.length > 1) segments.push(segment);
        segment = [];
      }
    }

    if (segment.length > 1) segments.push(segment);
    return segments;
  }

  function renderPlot(points) {
    if (!points.some(Boolean)) return "";

    const width = points.length * unitsPerColumn;
    const segments = getSegments(points);
    const paths = segments.map((segment) => ({
      first: segment[0].x,
      line: segment.map(({ x, y }, index) => `${index ? "L" : "M"}${x} ${y.toFixed(2)}`).join(" "),
    }));

    return `<svg class="hourly-plot" viewBox="0 0 ${width} 100" preserveAspectRatio="none"
      aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="hourly-area-fill" x2="0" y2="100%">
          <stop offset="0%" stop-color="currentColor" stop-opacity=".22"/>
          <stop offset="100%" stop-color="currentColor" stop-opacity=".03"/>
        </linearGradient>
      </defs>
      <path class="hourly-rule" d="M0 20H${width} M0 50H${width} M0 80H${width}" fill="none"
        vector-effect="non-scaling-stroke"/>
      ${paths.map(({ first, line }) => `<path class="hourly-area" d="${line} V100 H${first}Z"
        fill="url(#hourly-area-fill)"/><path class="hourly-line" d="${line}" fill="none"
        vector-effect="non-scaling-stroke"/>`).join("")}
    </svg>`;
  }

  function renderColumn(hour, point, unit) {
    const { time, temperature, precipitation, condition, isCurrent } = hour;
    const dateTime = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(time) ? ` datetime="${time}"` : "";
    const dot = point ? `<span class="hourly-dot" style="--point-y:${point.y.toFixed(2)}%"></span>` : "";
    const temperatureLabel = format.temperature(temperature, unit);
    const rainLabel = Number.isFinite(precipitation) ? `${format.number(precipitation)}%` : "—";
    const temperatureDescription = temperatureLabel === "—"
      ? "Temperatura sin datos"
      : `Temperatura ${temperatureLabel} ${unit === "F" ? "Fahrenheit" : "Celsius"}`;
    const rainDescription = rainLabel === "—" ? "Probabilidad de lluvia sin datos" : `Probabilidad de lluvia ${rainLabel}`;

    return `<li class="hourly-item${isCurrent ? " hourly-item--current" : ""}">
      <time class="hourly-time"${dateTime}${isCurrent ? ' aria-current="time"' : ""}>${isCurrent ? "Ahora" : format.time(time)}</time>
      <span class="hourly-point-track" aria-hidden="true">${dot}</span>
      <span class="hourly-temperature" aria-hidden="true">${temperatureLabel}</span>
      <span class="sr-only">${temperatureDescription}</span>
      <span class="hourly-conditions">
        ${icon(condition.icon)}<span class="sr-only">${condition.label}</span>
        <span class="hourly-rain" title="Probabilidad de lluvia">
          ${icon("humidity")} <span aria-hidden="true">${rainLabel}</span><span class="sr-only">${rainDescription}</span>
        </span>
      </span>
    </li>`;
  }

  function render(hourly, current, unit) {
    const hours = getHours(hourly, current);
    const forecast = document.getElementById("hourly-forecast");
    if (!hours.length) {
      forecast.textContent = "El pronóstico por hora no está disponible.";
      return;
    }

    const points = getPoints(hours);
    forecast.innerHTML = `
      <div class="hourly-chart" style="--hour-count:${hours.length}">
        ${renderPlot(points)}
        <ul class="hourly-track" role="list">
          ${hours.map((hour, index) => renderColumn(hour, points[index], unit)).join("")}
        </ul>
      </div>`;
  }

  window.HourlyChart = { render };
})();
