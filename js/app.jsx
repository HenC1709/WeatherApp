import { CitySearch } from './city-search.jsx';
import { Icon } from './icons.jsx';
import { useWeather } from './use-weather.js';
import { time } from './weather-format.js';
import { WeatherView } from './weather-view.jsx';

const units = [['C', 'Grados Celsius'], ['F', 'Grados Fahrenheit']];

function Header({ onSelect, locationPending, onLocate, unit, onChangeUnit }) {
  return (
    <header className="site-header">
      <div className="shell header-inner">
        <a className="wordmark" href="./" aria-label="Cielo, inicio">
          <span className="brand-mark"><Icon name="cloud-sun" /></span>
          <span>Cielo</span>
        </a>
        <CitySearch onSelect={onSelect} />
        <div className="header-actions">
          <button className="location-button" type="button" aria-label="Usar mi ubicación"
            aria-disabled={locationPending} title="Usar mi ubicación" onClick={onLocate}>
            <Icon name="location" /><span>Mi ubicación</span>
          </button>
          <div className="unit-switch" role="group" aria-label="Unidad de temperatura">
            {units.map(([value, label]) => (
              <button className="unit-button" type="button" key={value} aria-label={label}
                aria-pressed={unit === value} onClick={() => onChangeUnit(value)}>°{value}</button>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}

function WeatherFeedback({ forecastState, locationState, city, onRetry }) {
  const locationPending = locationState?.kind === 'loading';
  const state = locationState ?? forecastState;
  const message = locationState?.kind === 'error' && forecastState?.kind === 'error'
    ? `${locationState.message} ${forecastState.message}`
    : state?.message;

  return (
    <div className="weather-feedback">
      <div className="weather-announcement" role="status">
        {message ? (
          <p className="weather-status" data-kind={state.kind}>
            <Icon name={state.kind === 'error' ? 'warning' : 'info'} />
            <span>{message}</span>
          </p>
        ) : city && <p className="sr-only">Pronóstico de {city} actualizado.</p>}
      </div>
      {forecastState?.failedPlace && !locationPending && (
        <button className="retry-button" type="button" onClick={onRetry}>Reintentar</button>
      )}
    </div>
  );
}

export function App() {
  const { weather, unit, forecastState, locationState, loadWeather, locate, retry, changeUnit } = useWeather();
  const localTime = time(weather?.forecast.current.time);
  const loading = forecastState?.kind === 'loading';

  return (
    <>
      <a className="skip-link" href="#main">Saltar al contenido</a>
      <Header onSelect={(place) => loadWeather(place, true)} locationPending={locationState?.kind === 'loading'}
        onLocate={locate} unit={unit} onChangeUnit={changeUnit} />
      <main id="main" className="shell dashboard" tabIndex={-1}>
        <div className="dashboard-heading">
          <h1>El tiempo</h1>
          {localTime !== '—' && (
            <p className="dashboard-date">
              <Icon name="clock" />
              <span>Datos de las <time dateTime={weather.forecast.current.time}>{localTime}</time> · hora local</span>
            </p>
          )}
        </div>
        <WeatherFeedback forecastState={forecastState} locationState={locationState}
          city={weather?.place.name} onRetry={retry} />
        {weather && <WeatherView weather={weather} unit={unit} loading={loading} />}
      </main>
      <footer className="site-footer shell">
        <p>Datos meteorológicos de <a href="https://open-meteo.com/">Open-Meteo</a></p>
      </footer>
    </>
  );
}
