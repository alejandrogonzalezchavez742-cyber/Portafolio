import { Droplets, Heart, MapPin, Thermometer, Wind } from "lucide-react";
import { getWeatherDescription } from "../utils/weatherCodes.js";
import WeatherIcon from "./WeatherIcon.jsx";

function Metric({ icon: Icon, label, value, detail }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-slate-50 px-3 py-3 sm:px-4">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-brand shadow-sm">
        <Icon aria-hidden="true" className="h-[18px] w-[18px]" strokeWidth={1.8} />
      </span>
      <span className="min-w-0">
        <span className="block text-[11px] font-medium text-muted">{label}</span>
        <span className="block truncate text-sm font-bold text-ink">{value}</span>
        {detail && <span className="block truncate text-[10px] text-slate-400">{detail}</span>}
      </span>
    </div>
  );
}

export default function CurrentWeather({ city, weather, isFavorite, onToggleFavorite }) {
  const detail = [city.admin1, city.country].filter(Boolean).join(", ");

  return (
    <section aria-labelledby="current-weather-title" className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#4d63df] via-[#6177ed] to-[#8298f6] p-5 text-white shadow-[0_22px_55px_rgba(82,104,232,0.2)] sm:p-7">
      <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full border border-white/10" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-2 -top-16 h-64 w-64 rounded-full border border-white/10" />
      <div className="relative flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-sm font-medium text-white/80">
            <MapPin aria-hidden="true" className="h-4 w-4" />
            <span className="truncate">{detail || "Ubicación seleccionada"}</span>
          </p>
          <h1 id="current-weather-title" className="mt-1 truncate text-2xl font-bold tracking-tight sm:text-3xl">{city.name}</h1>
        </div>
        <button
          type="button"
          aria-pressed={isFavorite}
          aria-label={isFavorite ? "Quitar ciudad de favoritos" : "Añadir ciudad a favoritos"}
          onClick={onToggleFavorite}
          className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl border transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${isFavorite ? "border-white/30 bg-white text-rose-500" : "border-white/25 bg-white/10 text-white hover:bg-white/20"}`}
        >
          <Heart aria-hidden="true" className="h-5 w-5" fill={isFavorite ? "currentColor" : "none"} />
        </button>
      </div>

      <div className="relative mt-8 grid gap-7 md:grid-cols-[minmax(0,1fr)_minmax(250px,0.9fr)] md:items-center">
        <div className="flex items-center gap-4 sm:gap-6">
          <WeatherIcon code={weather.code} isDay={weather.isDay} className="h-[76px] w-[76px] shrink-0 text-amber-100 sm:h-24 sm:w-24" />
          <div>
            <p className="text-[68px] font-semibold leading-none tracking-[-0.08em] sm:text-[84px]">{Math.round(weather.temperature)}<span className="align-top text-4xl font-medium tracking-normal">°</span></p>
            <p className="mt-2 text-sm font-medium text-white/85">{getWeatherDescription(weather.code)}</p>
            <p className="mt-1 text-xs text-white/65">Sensación de {Math.round(weather.feelsLike)}°</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <Metric icon={Thermometer} label="Sensación" value={`${Math.round(weather.feelsLike)}°`} detail="Temperatura aparente" />
          <Metric icon={Droplets} label="Humedad" value={`${weather.humidity}%`} detail="Humedad relativa" />
          <Metric icon={Wind} label="Viento" value={`${Math.round(weather.windSpeed)} km/h`} detail="Velocidad actual" />
          <Metric icon={Droplets} label="Precipitación" value={`${weather.precipitation} mm`} detail="En este momento" />
        </div>
      </div>
    </section>
  );
}
