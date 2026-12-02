import { lazy, Suspense, useEffect, useLayoutEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { ArrowRight, CloudSun, Compass, Moon, RefreshCw, Sun } from "lucide-react";
import CurrentWeather from "./components/CurrentWeather.jsx";
import SearchBar from "./components/SearchBar.jsx";
import Sidebar from "./components/Sidebar.jsx";
import { clearHistory, fetchWeatherForCity, selectIsFavorite, selectWeather, toggleFavorite } from "./features/weather/weatherSlice.js";
import { readThemePreference, writeThemePreference } from "./utils/persistence.js";

const defaultCity = {
  name: "Ciudad de México",
  admin1: "Ciudad de México",
  country: "México",
  countryCode: "MX",
  latitude: 19.4326,
  longitude: -99.1332,
  timezone: "America/Mexico_City",
};

const ForecastChart = lazy(() => import("./components/ForecastChart.jsx"));

function LoadingPanel() {
  return (
    <div role="status" className="rounded-[28px] border border-slate-100 bg-white p-7 shadow-card">
      <span className="sr-only">Cargando el pronóstico del tiempo</span>
      <div className="animate-pulse">
        <div className="h-4 w-36 rounded bg-slate-100" />
        <div className="mt-3 h-8 w-52 rounded bg-slate-100" />
        <div className="mt-8 grid gap-7 md:grid-cols-2">
          <div className="h-36 rounded-2xl bg-slate-100" />
          <div className="grid grid-cols-2 gap-3">
            <div className="h-16 rounded-2xl bg-slate-100" />
            <div className="h-16 rounded-2xl bg-slate-100" />
            <div className="h-16 rounded-2xl bg-slate-100" />
            <div className="h-16 rounded-2xl bg-slate-100" />
          </div>
        </div>
      </div>
    </div>
  );
}

function LoadingChart() {
  return (
    <div role="status" className="flex h-[280px] items-center justify-center rounded-[26px] border border-slate-100 bg-white text-sm text-muted shadow-card">
      <span className="sr-only">Cargando el gráfico del pronóstico</span>
      <span className="h-7 w-7 animate-spin rounded-full border-2 border-brand/20 border-t-brand" />
    </div>
  );
}

function ErrorPanel({ message, onRetry }) {
  return (
    <div role="alert" className="rounded-[26px] border border-rose-100 bg-white p-7 shadow-card sm:p-9">
      <div className="grid h-12 w-12 place-items-center rounded-2xl bg-rose-50 text-rose-500">
        <CloudSun aria-hidden="true" className="h-6 w-6" />
      </div>
      <h2 className="mt-5 text-lg font-bold text-ink">No pudimos consultar el clima</h2>
      <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted">{message}</p>
      <button type="button" onClick={onRetry} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
        <RefreshCw aria-hidden="true" className="h-4 w-4" />
        Intentar de nuevo
      </button>
    </div>
  );
}

export default function App() {
  const dispatch = useDispatch();
  const weather = useSelector(selectWeather);
  const currentCityIsFavorite = useSelector((state) => weather.currentCity && selectIsFavorite(state, weather.currentCity));
  const [theme, setTheme] = useState(readThemePreference);

  useLayoutEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
    writeThemePreference(theme);
  }, [theme]);

  useEffect(() => {
    dispatch(fetchWeatherForCity(defaultCity));
  }, [dispatch]);

  const selectCity = (city) => dispatch(fetchWeatherForCity(city));
  const toggleTheme = () => setTheme((currentTheme) => (currentTheme === "dark" ? "light" : "dark"));

  return (
    <div className="flex min-h-screen flex-col bg-[#f5f7fb] text-ink">
      <header className="relative z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-10">
          <a href="#" aria-label="Clima, inicio" className="flex shrink-0 items-center gap-3 rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand">
            <span className="grid h-10 w-10 place-items-center rounded-[14px] bg-gradient-to-br from-brand to-[#8395ff] text-white shadow-lg shadow-brand/20">
              <Sun aria-hidden="true" className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-base font-extrabold tracking-tight text-ink">clima<span className="text-brand">.</span></span>
              <span className="block text-[10px] font-medium text-muted">Tu pronóstico de un vistazo</span>
            </span>
          </a>
          <SearchBar onSelectCity={selectCity} />
          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2 rounded-full bg-emerald-50 px-3 py-2 text-[11px] font-semibold text-emerald-700 sm:flex">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Datos en vivo
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Activar modo claro" : "Activar modo oscuro"}
              aria-pressed={theme === "dark"}
              title={theme === "dark" ? "Activar modo claro" : "Activar modo oscuro"}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 hover:text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              {theme === "dark" ? <Sun aria-hidden="true" className="h-[18px] w-[18px]" /> : <Moon aria-hidden="true" className="h-[18px] w-[18px]" />}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pb-9 pt-7 sm:px-6 sm:pt-9 lg:px-10 lg:pt-11">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-brand">
              <Compass aria-hidden="true" className="h-3.5 w-3.5" />
              Panel meteorológico
            </p>
            <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-[30px]">El tiempo, más claro.</h1>
            <p className="mt-1 text-sm text-muted">Consulta las condiciones actuales y planifica tu semana.</p>
          </div>
          <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[10px] font-medium text-muted">
            Pronóstico de Open-Meteo
          </span>
        </div>

        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
          <div className="grid min-w-0 gap-5">
            {weather.status === "loading" && !weather.currentWeather ? (
              <LoadingPanel />
            ) : weather.status === "failed" && !weather.currentWeather ? (
              <ErrorPanel message={weather.error} onRetry={() => selectCity(weather.currentCity || defaultCity)} />
            ) : weather.currentWeather && weather.currentCity ? (
              <>
                {weather.status === "failed" && (
                  <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                    <span>No se actualizaron los datos: {weather.error}</span>
                    <button type="button" onClick={() => selectCity(weather.currentCity)} className="font-bold underline underline-offset-2">Reintentar</button>
                  </div>
                )}
                {weather.status === "loading" && (
                  <p role="status" className="text-xs font-medium text-brand">Actualizando el pronóstico...</p>
                )}
                <CurrentWeather
                  city={weather.currentCity}
                  weather={weather.currentWeather}
                  isFavorite={Boolean(currentCityIsFavorite)}
                  onToggleFavorite={() => dispatch(toggleFavorite(weather.currentCity))}
                />
                <Suspense fallback={<LoadingChart />}>
                  <ForecastChart forecast={weather.forecast} dark={theme === "dark"} />
                </Suspense>
              </>
            ) : (
              <LoadingPanel />
            )}
          </div>
          <Sidebar
            favorites={weather.favorites}
            history={weather.history}
            onSelectCity={selectCity}
            onClearHistory={() => dispatch(clearHistory())}
          />
        </div>

      </main>
      <footer className="w-full border-t border-white/10 bg-[#141711] text-white">
        <div className="mx-auto flex min-h-24 w-full max-w-[1440px] flex-col items-start justify-between gap-4 px-4 py-5 sm:flex-row sm:items-center sm:px-6 lg:px-10">
          <a href="#" aria-label="Clima, volver al inicio" className="inline-flex shrink-0 items-center gap-2 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
            <img src="./clima-icon.svg" alt="" className="h-9 w-9 rounded-xl" />
            <span className="text-sm font-extrabold tracking-tight">clima<span className="text-[#d4f36a]">.</span></span>
          </a>
          <p className="max-w-2xl text-xs leading-relaxed text-slate-300">
            Temperaturas en °C · Viento en km/h · Datos de Open-Meteo
            <a href="../../../terminos.html" className="ml-2 font-semibold text-white underline underline-offset-2 transition hover:text-[#d4f36a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
              Términos y condiciones
            </a>
          </p>
          <a href="../../../proyectos.html" className="inline-flex shrink-0 items-center gap-2 rounded-lg py-2 text-sm font-bold text-white transition hover:text-[#d4f36a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
            Ver más proyectos <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </a>
        </div>
      </footer>
    </div>
  );
}
