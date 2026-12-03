(function () {
  const sun = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4"/>';
  const moon = '<path d="M20.9 14.2A8.8 8.8 0 0 1 9.8 3.1a8.9 8.9 0 1 0 11.1 11.1Z"/>';
  const cloud = '<path d="M6.5 19a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.6 1.1h.5a4 4 0 1 1 0 8Z"/>';
  const smallCloud = '<path d="M7 20a4 4 0 1 1 1-7.9 5 5 0 0 1 9.6 2.3 2.8 2.8 0 1 1 1.6 5.6Z"/>';
  const highCloud = '<path d="M6.5 15.5a4 4 0 0 1-.5-8 5.6 5.6 0 0 1 10.9 1.2 3.5 3.5 0 1 1 1.1 6.8Z"/>';

  const shapes = {
    sun: `<g class="wx-icon-sun">${sun}</g>`,
    moon,
    cloud,
    'cloud-sun': `<path class="wx-icon-sun" d="M11.3 12.4a4 4 0 1 1 4.2-4.2M11.5 2v1.4M5 8.5h1.4m.5-4.6 1 1m8.5-1 1-1m.5 5.6H20"/>${smallCloud}`,
    'cloud-moon': `<path d="M9.5 12.5A5.5 5.5 0 0 1 12 3.1a5.5 5.5 0 0 0 7 7 5.4 5.4 0 0 1-2.8 3.3"/>${smallCloud}`,
    fog: `${highCloud}<path d="M4 19h16m-12 3h8"/>`,
    rain: `${highCloud}<path class="wx-icon-rain" d="m8 18.5-1 2.5m5-2.5-1 2.5m5-2.5-1 2.5"/>`,
    snow: `${highCloud}<path class="wx-icon-rain" d="M8 19v.1m4 2v.1m4-2v.1" stroke-width="2.5"/>`,
    storm: `${highCloud}<path class="wx-icon-sun" d="m12.4 14-2.9 4.4H13l-1.3 4.1 4.6-5.9h-3.6l1-2.6"/>`,
    search: '<circle cx="10.7" cy="10.7" r="6.4"/><path d="m15.3 15.3 4.2 4.2"/>',
    pin: '<path d="M19 10c0 5-7 10-7 10S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.1"/>',
    location: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.2"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 1.8"/>',
    calendar: '<rect x="4" y="6" width="16" height="14" rx="2"/><path d="M8 4v4m8-4v4M4 11h16m-11 4h.1m5.8 0h.1"/>',
    sunrise: '<path d="M3 17h18m-16 4h14M7 17a5 5 0 1 1 10 0M12 3v5m-2-3 2-2 2 2M4.5 10l2 2m11 0 2-2"/>',
    humidity: '<path d="M12 3c-3.3 4.3-6 7.2-6 10.5a6 6 0 1 0 12 0C18 10.2 15.3 7.3 12 3Z"/><path d="M9 14a3 3 0 0 0 3 3"/>',
    droplets: '<path d="M12 3c-3.2 4-5 6.2-5 8.5a5 5 0 1 0 10 0C17 9.2 15.2 7 12 3ZM5 16c-1 1.3-1.6 2.1-1.6 3.1a1.6 1.6 0 1 0 3.2 0c0-1-.6-1.8-1.6-3.1Zm14 0c-1 1.3-1.6 2.1-1.6 3.1a1.6 1.6 0 1 0 3.2 0c0-1-.6-1.8-1.6-3.1Z"/>',
    wind: '<path d="M3 8h11a2.5 2.5 0 1 0-2.5-2.5M3 12h15a2.5 2.5 0 1 1-2.5 2.5M3 16h7a2.5 2.5 0 1 1-2.5 2.5"/>',
    pressure: '<path d="M5.6 19a8.5 8.5 0 1 1 12.8 0H5.6Z"/><path d="m11 14 4.2-4.2M8 17h8M6.5 12h1m4.5-5v1m4.5 4h1"/>',
    uv: sun,
    warning: '<path d="m10.6 4.7-7.1 12A1.6 1.6 0 0 0 4.9 19h14.2a1.6 1.6 0 0 0 1.4-2.3l-7.1-12a1.6 1.6 0 0 0-2.8 0ZM12 9v4m0 3h.01"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5m0-8h.01"/>',
  };

  function render(name) {
    const icon = Object.hasOwn(shapes, name) ? name : 'info';
    return `<svg class="wx-icon wx-icon--${icon}" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${shapes[icon]}</svg>`;
  }

  function hydrate(root = document) {
    root.querySelectorAll('[data-icon]').forEach((element) => {
      element.innerHTML = render(element.dataset.icon);
      element.setAttribute('aria-hidden', 'true');
    });
  }

  window.WeatherIcons = { render, hydrate };
})();
