# Cielo

App web de práctica que consulta el tiempo actual, las próximas horas y siete días de pronóstico. La primera consulta muestra Caracas. Puedes buscar otra ciudad, usar la ubicación del dispositivo y cambiar entre °C y °F.

## Ejecutar

Abre [index.html](index.html) en el navegador. La app necesita Internet para consultar Open-Meteo y funciona sin instalar dependencias ni configurar una clave de API.

Si la ubicación está bloqueada al abrir el archivo directamente, sirve la carpeta con Live Server u otro servidor local. Con Python instalado, puedes ejecutar este comando en la carpeta del proyecto y abrir [localhost:8000](http://localhost:8000/).

```sh
python -m http.server 8000
```

## Cómo funciona

1. `js/city-search.js` consulta la API de geocodificación al escribir y permite elegir un resultado.
2. `js/weather-api.js` envía la latitud y longitud a la API de pronóstico con `fetch`.
3. `js/app.js` coordina las solicitudes y guarda la unidad y la última ciudad elegida en `localStorage`. Las coordenadas obtenidas con «Mi ubicación» se usan para la consulta actual.
4. `js/weather-format.js`, `js/weather-view.js` y `js/icons.js` preparan y muestran los datos. `js/hourly-chart.js` dibuja la gráfica de temperatura con las lecturas por hora.
5. `index.html` define la estructura y los archivos de `css/` contienen los estilos.

Datos de [Open-Meteo](https://open-meteo.com/). Documentación de [geocodificación](https://open-meteo.com/en/docs/geocoding-api) y [pronóstico](https://open-meteo.com/en/docs).

## Imagen del panel

La portada usa [montana-1536.webp](assets/montana-1536.webp), una [versión ligera](assets/montana-768.webp) y un [encuadre vertical para móvil](assets/montana-retrato.webp). El panorama se generó con la herramienta integrada ImageGen.

> Use case: photorealistic-natural. Asset: wide background photograph for an editorial weather dashboard, no interface. A magnificent panoramic view of a lush Venezuelan coastal mountain range seen from high elevation, with rolling emerald forest ridges and low mist in the valleys just after dawn. A pale muted apricot and cream sky with beautiful sweeping weather clouds and soft sun streaks, deep almost black-green slopes on the left, an expressive tall ridge and cloud forms catching light at center-right. Visually arresting luxury travel editorial landscape photography, fine natural texture, sophisticated dark forest green, warm pale peach illumination, cinematic depth. Extremely wide panoramic composition intended for a 3:1 crop across the center and a portrait mobile crop at center-right. Keep the left half uncluttered and dark enough for large cream typography. No people, no buildings, no writing, no graphic overlays, no frames.

[cloudscape.webp](assets/cloudscape.webp) se generó con la herramienta integrada ImageGen.

> Photorealistic aerial cloudscape texture for the current-weather card in a dark navy weather dashboard. Wide landscape 3:2 composition. The left half is a smooth deep navy twilight sky with almost no detail, for white interface text over it. On the right, natural sculptural billowing cumulus cloud layers with cool slate-blue shadows and a soft silver-blue backlight, a faint atmospheric horizon and richer dark layers below. Subtle, refined, naturally photographed from high altitude, softly moody. Keep brightness subdued on the right as an icon sits over it. No text, no labels, no visible sun disk, no moon, no land, no interface, no frame.

La tipografía [Instrument Serif](https://github.com/google/fonts/tree/main/ofl/instrumentserif) se sirve desde el proyecto y se distribuye con su [licencia](assets/instrument-serif-OFL.txt).
