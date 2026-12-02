# Clima

Aplicación responsive para consultar el tiempo actual y el pronóstico de siete días. Usa React, Vite, Redux Toolkit, Tailwind CSS, Recharts y la API gratuita de Open-Meteo.

## Requisitos

- Node.js 18 o posterior
- npm
- Conexión a internet para consultar Open-Meteo

## Instalación y ejecución

```bash
npm install
npm run dev
```

Para generar y probar la versión de producción:

```bash
npm run build
npm run preview
```

## Estructura

```text
Clima/
├── index.html
├── package.json
├── postcss.config.js
├── public/
│   └── clima-icon.svg
├── tailwind.config.js
├── vite.config.js
├── dist/                 # Salida estática generada por el build
└── src/
    ├── App.jsx
    ├── app/
    │   └── store.js
    ├── components/
    │   ├── CurrentWeather.jsx
    │   ├── ForecastChart.jsx
    │   ├── SearchBar.jsx
    │   ├── Sidebar.jsx
    │   └── WeatherIcon.jsx
    ├── features/
    │   └── weather/
    │       ├── weatherAPI.js
    │       └── weatherSlice.js
    ├── main.jsx
    ├── styles.css
    └── utils/
        ├── persistence.js
        └── weatherCodes.js
```

`npm run build` genera `dist/`, que es la versión estática enlazada desde la demo del portafolio. Los favoritos y las seis búsquedas más recientes se guardan en `localStorage`. El tema claro/oscuro también se conserva y, si no hay una preferencia guardada, sigue la preferencia del sistema. Las ubicaciones y los datos meteorológicos se consultan en Open-Meteo sin una API key.
