# Cielo

App web de práctica que consulta el tiempo actual, las próximas horas y siete días de pronóstico. La primera consulta muestra Caracas. Puedes buscar otra ciudad, usar la ubicación del dispositivo y cambiar entre °C y °F.

## Ejecutar

Instala Node.js 22.12 o posterior. Desde la carpeta del proyecto, ejecuta:

```sh
npm ci
npm run dev
```

Abre [localhost:8000](http://localhost:8000/). Ese puerto conserva las preferencias de la versión anterior cuando usabas la misma dirección. Si sigue abierto el servidor anterior, ciérralo antes de ejecutar Vite. La app requiere Internet para consultar Open-Meteo. La ubicación del dispositivo funciona desde localhost o HTTPS.

Para generar la versión lista para alojar, ejecuta `npm run build`. Vite escribe los archivos en `dist/`. Puedes comprobarlos en [localhost:4173](http://localhost:4173/) con `npm run preview`.

## Cómo funciona

1. `js/main.jsx` monta la aplicación. `js/app.jsx` reúne la cabecera, el pronóstico y los avisos.
2. `js/city-search.jsx` presenta sugerencias de la API de geocodificación y entrega la ciudad elegida a la aplicación.
3. `js/use-weather.js` coordina las consultas de `js/weather-api.js` a partir de las coordenadas, la ubicación del dispositivo y los reintentos. La unidad y la última ciudad elegida se guardan en `localStorage`.
4. `js/weather-view.jsx` muestra el tiempo actual, los siete días y los detalles. `js/hourly-chart.jsx` dibuja las próximas doce horas. Ambos usan los formatos de `js/weather-format.js`.
5. Los estilos están en `css/` y el tráfico a Open-Meteo sale del navegador sin clave de API.

Datos de [Open-Meteo](https://open-meteo.com/). Documentación de [geocodificación](https://open-meteo.com/en/docs/geocoding-api) y [pronóstico](https://open-meteo.com/en/docs).

## Imagen del panel

La portada usa [montana-1536.webp](assets/montana-1536.webp), una [versión ligera](assets/montana-768.webp) y un [encuadre vertical para móvil](assets/montana-retrato.webp). El panorama se generó con la herramienta integrada ImageGen.

> Use case: photorealistic-natural. Asset: wide background photograph for an editorial weather dashboard, no interface. A magnificent panoramic view of a lush Venezuelan coastal mountain range seen from high elevation, with rolling emerald forest ridges and low mist in the valleys just after dawn. A pale muted apricot and cream sky with beautiful sweeping weather clouds and soft sun streaks, deep almost black-green slopes on the left, an expressive tall ridge and cloud forms catching light at center-right. Visually arresting luxury travel editorial landscape photography, fine natural texture, sophisticated dark forest green, warm pale peach illumination, cinematic depth. Extremely wide panoramic composition intended for a 3:1 crop across the center and a portrait mobile crop at center-right. Keep the left half uncluttered and dark enough for large cream typography. No people, no buildings, no writing, no graphic overlays, no frames.

[cloudscape.webp](assets/cloudscape.webp) corresponde a una versión previa del panel y se generó con la herramienta integrada ImageGen.

> Photorealistic aerial cloudscape texture for the current-weather card in a dark navy weather dashboard. Wide landscape 3:2 composition. The left half is a smooth deep navy twilight sky with almost no detail, for white interface text over it. On the right, natural sculptural billowing cumulus cloud layers with cool slate-blue shadows and a soft silver-blue backlight, a faint atmospheric horizon and richer dark layers below. Subtle, refined, naturally photographed from high altitude, softly moody. Keep brightness subdued on the right as an icon sits over it. No text, no labels, no visible sun disk, no moon, no land, no interface, no frame.

La tipografía [Instrument Serif](https://github.com/google/fonts/tree/main/ofl/instrumentserif) se sirve desde el proyecto y se distribuye con su [licencia](assets/instrument-serif-OFL.txt).
