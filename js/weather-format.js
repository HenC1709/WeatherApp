const locale = 'es';
const missing = '—';
const todayOptions = { weekday: 'long', day: 'numeric', month: 'long' };
const compassPoints = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];
const weatherCodes = {
  2: ['Parcialmente nublado', 'cloud-sun', 'cloud-moon'],
  3: ['Nublado', 'cloud'],
  45: ['Niebla', 'fog'],
  48: ['Niebla con escarcha', 'fog'],
  51: ['Llovizna ligera', 'rain'],
  53: ['Llovizna', 'rain'],
  55: ['Llovizna intensa', 'rain'],
  56: ['Llovizna helada ligera', 'rain'],
  57: ['Llovizna helada intensa', 'rain'],
  61: ['Lluvia ligera', 'rain'],
  63: ['Lluvia moderada', 'rain'],
  65: ['Lluvia intensa', 'rain'],
  66: ['Lluvia helada ligera', 'rain'],
  67: ['Lluvia helada intensa', 'rain'],
  71: ['Nieve ligera', 'snow'],
  73: ['Nieve moderada', 'snow'],
  75: ['Nieve intensa', 'snow'],
  77: ['Nieve granulada', 'snow'],
  80: ['Chubascos ligeros', 'rain'],
  81: ['Chubascos moderados', 'rain'],
  82: ['Chubascos intensos', 'rain'],
  85: ['Chubascos de nieve ligeros', 'snow'],
  86: ['Chubascos de nieve intensos', 'snow'],
  95: ['Tormenta eléctrica', 'storm'],
  96: ['Tormenta con granizo ligero', 'storm'],
  97: ['Tormenta eléctrica intensa', 'storm'],
  99: ['Tormenta con granizo intenso', 'storm']
};

export function condition(code, isDay = true) {
  if (code === 0 || code === 1) {
    const label = code === 0 ? 'Despejado' : 'Mayormente despejado';
    return { label, icon: isDay ? 'sun' : 'moon' };
  }

  const [label, dayIcon, nightIcon = dayIcon] = weatherCodes[code] ?? ['Sin datos', 'cloud'];
  return { label, icon: isDay ? dayIcon : nightIcon };
}

export function temperature(value, unit = 'C') {
  if (!Number.isFinite(value)) return missing;
  const converted = unit === 'F' ? value * 9 / 5 + 32 : value;
  return `${Math.round(converted)}°`;
}

export function time(isoLocal) {
  return isoLocal?.match(/T(\d{2}:\d{2})/)?.[1] ?? missing;
}

export function date(isoLocal, options = todayOptions) {
  if (!isoLocal) return missing;
  // Open-Meteo supplies local calendar dates. Format in UTC to keep the same day in any browser.
  const yearMonthDay = isoLocal.slice(0, 10);
  const value = new Date(`${yearMonthDay}T00:00:00Z`);
  if (!Number.isFinite(value.getTime())) return missing;
  return new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).format(value);
}

export function windDirection(degrees) {
  if (!Number.isFinite(degrees)) return missing;
  const index = Math.round(degrees / 45);
  return compassPoints[((index % 8) + 8) % 8];
}

export function number(value, maximumFractionDigits = 0) {
  if (!Number.isFinite(value)) return missing;
  return new Intl.NumberFormat(locale, { maximumFractionDigits }).format(value);
}

export function placeRegion(place) {
  const parts = [place.name, place.region, place.country]
    .filter((part) => typeof part === 'string')
    .map((part) => part.trim())
    .filter(Boolean);
  return [...new Set(parts)].slice(1).join(', ');
}
