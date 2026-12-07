import React, { Fragment, useId } from 'react';
import { Icon } from './icons.jsx';
import * as format from './weather-format.js';

const maxHours = 12;
const unitsPerColumn = 100;
const localDateTime = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

function getHours(hourly, current) {
  const times = hourly?.time;
  if (!Array.isArray(times)) return [];

  const currentHour = typeof current?.time === 'string' ? current.time.slice(0, 13) : '';
  const start = Math.max(0, times.findIndex((time) => typeof time === 'string' && time.slice(0, 13) >= currentHour));
  return times.slice(start, start + maxHours).flatMap((time, offset) => {
    if (typeof time !== 'string') return [];

    const index = start + offset;
    const isCurrent = currentHour !== '' && time.slice(0, 13) === currentHour;
    const weatherCode = isCurrent ? current.weather_code : hourly.weather_code?.[index];
    const isDay = isCurrent ? current.is_day : hourly.is_day?.[index];
    return [{
      time: isCurrent ? current.time : time,
      temperature: isCurrent ? current.temperature_2m : hourly.temperature_2m?.[index],
      precipitation: hourly.precipitation_probability?.[index],
      condition: format.condition(weatherCode, isDay !== 0),
      isCurrent,
    }];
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

function HourlyPlot({ points }) {
  const gradientId = useId();
  if (!points.some(Boolean)) return null;

  const width = points.length * unitsPerColumn;
  return (
    <svg className="hourly-plot" viewBox={`0 0 ${width} 100`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={gradientId} x2="0" y2="100%">
          <stop offset="0%" stopColor="currentColor" stopOpacity=".22" />
          <stop offset="100%" stopColor="currentColor" stopOpacity=".03" />
        </linearGradient>
      </defs>
      <path className="hourly-rule" d={`M0 20H${width} M0 50H${width} M0 80H${width}`} fill="none" vectorEffect="non-scaling-stroke" />
      {getSegments(points).map((segment) => {
        const start = segment[0].x;
        const line = segment.map(({ x, y }, index) => `${index ? 'L' : 'M'}${x} ${y.toFixed(2)}`).join(' ');
        return (
          <Fragment key={start}>
            <path className="hourly-area" d={`${line} V100 H${start}Z`} fill={`url(#${gradientId})`} />
            <path className="hourly-line" d={line} fill="none" vectorEffect="non-scaling-stroke" />
          </Fragment>
        );
      })}
    </svg>
  );
}

function HourlyColumn({ hour, point, unit }) {
  const { time, temperature, precipitation, condition, isCurrent } = hour;
  const dateTime = localDateTime.test(time) ? time : undefined;
  const temperatureLabel = format.temperature(temperature, unit);
  const rainLabel = Number.isFinite(precipitation) ? `${format.number(precipitation)}%` : '—';
  const temperatureDescription = Number.isFinite(temperature)
    ? `Temperatura ${temperatureLabel} ${unit === 'F' ? 'Fahrenheit' : 'Celsius'}`
    : 'Temperatura sin datos';
  const rainDescription = `Probabilidad de lluvia ${rainLabel === '—' ? 'sin datos' : rainLabel}`;

  return (
    <li className={isCurrent ? 'hourly-item hourly-item--current' : 'hourly-item'}>
      <time className="hourly-time" dateTime={dateTime} aria-current={isCurrent ? 'time' : undefined}>
        {isCurrent ? 'Ahora' : format.time(time)}
      </time>
      <span className="hourly-point-track" aria-hidden="true">
        {point && <span className="hourly-dot" style={{ '--point-y': `${point.y.toFixed(2)}%` }} />}
      </span>
      <span className="hourly-temperature" aria-hidden="true">{temperatureLabel}</span>
      <span className="sr-only">{temperatureDescription}</span>
      <span className="hourly-conditions">
        <Icon name={condition.icon} />
        <span className="sr-only">{condition.label}</span>
        <span className="hourly-rain" title="Probabilidad de lluvia">
          <Icon name="humidity" />
          <span aria-hidden="true">{rainLabel}</span>
          <span className="sr-only">{rainDescription}</span>
        </span>
      </span>
    </li>
  );
}

export function HourlyChart({ hourly, current, unit }) {
  const hours = getHours(hourly, current);
  const points = getPoints(hours);

  return (
    <div id="hourly-forecast" tabIndex={0} role="region" aria-label="Horas del pronóstico">
      {hours.length ? (
        <div className="hourly-chart" style={{ '--hour-count': hours.length }}>
          <HourlyPlot points={points} />
          <ol className="hourly-track" role="list">
            {hours.map((hour, index) => (
              <HourlyColumn key={`${hour.time}-${index}`} hour={hour} point={points[index]} unit={unit} />
            ))}
          </ol>
        </div>
      ) : <p>El pronóstico por hora no está disponible.</p>}
    </div>
  );
}
