import { Icon } from './icons.jsx';
import { HourlyChart } from './hourly-chart.jsx';
import { condition, date, number, placeRegion, temperature, time, windDirection } from './weather-format.js';
import landscape from '../assets/montana-1536.webp';
import landscapeSmall from '../assets/montana-768.webp';
import landscapePortrait from '../assets/montana-retrato.webp';

function CurrentWeather({ place, current, daily, unit }) {
  const isDay = current.is_day !== 0;
  const sky = condition(current.weather_code, isDay);
  const region = placeRegion(place);
  const readings = [
    ['Sensación', current.apparent_temperature],
    ['Mínima', daily.temperature_2m_min?.[0]],
    ['Máxima', daily.temperature_2m_max?.[0]],
  ];

  return (
    <section className="current-card" data-light={isDay ? 'day' : 'night'}
      aria-label="Estado actual del tiempo">
      <picture className="hero-scene">
        <source media="(max-width: 37rem)" srcSet={landscapePortrait} width="640" height="800" />
        <img src={landscape} srcSet={`${landscapeSmall} 768w, ${landscape} 1536w`}
          sizes="(min-width: 82rem) 78rem, 96vw" width="1536" height="512" alt="" fetchPriority="high" />
      </picture>
      <div id="current-weather">
        <div className="current-location">
          <time className="current-date" dateTime={current.time}>{date(current.time)}</time>
          <h2 className="current-city">{place.name}</h2>
          {region && <p className="current-region"><Icon name="pin" /> {region}</p>}
        </div>
        <div className="current-art"><Icon name={sky.icon} /><p>{sky.label}</p></div>
        <div className="current-readings">
          <p className="current-temperature">
            {temperature(current.temperature_2m, unit)}
            {Number.isFinite(current.temperature_2m) && <span className="current-unit">{unit}</span>}
          </p>
          <dl className="current-stats">
            {readings.map(([label, value]) => (
              <div key={label}><dt>{label}</dt><dd>{temperature(value, unit)}</dd></div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

function DailyForecast({ daily, unit }) {
  const lows = daily.temperature_2m_min ?? [];
  const highs = daily.temperature_2m_max ?? [];
  const temperatures = [...lows, ...highs].filter(Number.isFinite);
  const min = temperatures.length ? Math.min(...temperatures) : 0;
  const span = temperatures.length ? Math.max(Math.max(...temperatures) - min, 1) : 1;

  return (
    <ul className="daily-list" role="list">
      {daily.time.map((day, index) => {
        const sky = condition(daily.weather_code?.[index]);
        const low = lows[index];
        const high = highs[index];
        const hasRange = Number.isFinite(low) && Number.isFinite(high);
        const left = hasRange ? ((low - min) / span) * 100 : 0;
        const width = hasRange ? Math.max(0, ((high - low) / span) * 100) : 0;
        const weekday = index === 0 ? 'Hoy' : date(day, { weekday: 'long' });

        return (
          <li className="daily-row" key={day}>
            <time className="daily-day" dateTime={day}>{weekday}</time>
            <Icon name={sky.icon} />
            <span className="daily-condition">{sky.label}</span>
            <span className="daily-low"><span className="sr-only">Mínima </span>{temperature(low, unit)}</span>
            <span className="daily-range" aria-hidden="true">
              {hasRange && <span style={{ '--range-left': `${left}%`, '--range-width': `${width}%` }} />}
            </span>
            <span className="daily-high"><span className="sr-only">Máxima </span>{temperature(high, unit)}</span>
          </li>
        );
      })}
    </ul>
  );
}

function measure(value, unit, decimals = 0) {
  return Number.isFinite(value) ? `${number(value, decimals)}${unit}` : '—';
}

function WeatherDetails({ current, daily }) {
  const direction = windDirection(current.wind_direction_10m);
  const period = Number.isFinite(current.interval) ? `Últimos ${current.interval / 60} min` : 'Acumulación reciente';
  const readings = [
    ['humidity', 'Humedad', measure(current.relative_humidity_2m, '%'), 'Humedad relativa'],
    ['wind', 'Viento', measure(current.wind_speed_10m, ' km/h'), `Dirección ${direction}`],
    ['pressure', 'Presión', measure(current.surface_pressure, ' hPa'), 'Presión en superficie'],
    ['uv', 'Índice UV', number(daily.uv_index_max?.[0], 1), 'Máximo de hoy'],
    ['droplets', 'Precipitación', measure(current.precipitation, ' mm', 1), period],
    ['sunrise', 'Amanecer', time(daily.sunrise?.[0]), `Atardecer ${time(daily.sunset?.[0])}`],
  ];

  return (
    <section className="highlights-section" aria-labelledby="details-title">
      <div className="section-heading"><h2 id="details-title">Detalles del tiempo</h2></div>
      <dl id="weather-highlights">
        {readings.map(([symbol, label, value, hint]) => (
          <div className="highlight-item" key={symbol}>
            <dt className="highlight-label"><Icon name={symbol} /> {label}</dt>
            <dd className="highlight-value">{value}</dd>
            <dd className="highlight-note">{hint}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function WeatherView({ weather, unit, loading }) {
  const { place, forecast: { current, hourly, daily } } = weather;

  return (
    <div id="weather-content" className="dashboard-content" aria-busy={loading}>
      <CurrentWeather place={place} current={current} daily={daily} unit={unit} />
      <div className="forecast-grid">
        <section className="forecast-card hourly-card" aria-labelledby="hourly-title">
          <div className="section-heading">
            <span className="section-icon"><Icon name="clock" /></span>
            <h2 id="hourly-title">Por hora</h2>
            <span className="section-meta">12 horas</span>
          </div>
          <HourlyChart key={`${place.latitude},${place.longitude}`} hourly={hourly} current={current} unit={unit} />
        </section>
        <section className="forecast-card daily-card" aria-labelledby="daily-title">
          <div className="section-heading">
            <span className="section-icon"><Icon name="calendar" /></span>
            <h2 id="daily-title">Próximos 7 días</h2>
          </div>
          <DailyForecast daily={daily} unit={unit} />
        </section>
      </div>
      <WeatherDetails current={current} daily={daily} />
    </div>
  );
}
