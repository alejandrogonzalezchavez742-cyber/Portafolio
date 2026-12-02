import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Droplets } from "lucide-react";
import { formatDay, getWeatherDescription } from "../utils/weatherCodes.js";
import WeatherIcon from "./WeatherIcon.jsx";

function ForecastTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const day = payload[0].payload;

  return (
    <div className="min-w-44 rounded-2xl border border-slate-100 bg-white p-3 shadow-xl">
      <p className="mb-2 text-xs font-semibold text-ink">{formatDay(day.date, { weekday: "long", day: "numeric", month: "short" })}</p>
      <div className="flex items-center gap-2 text-xs text-muted">
        <WeatherIcon code={day.code} className="h-4 w-4 text-brand" />
        <span>{getWeatherDescription(day.code)}</span>
      </div>
      <p className="mt-2 text-sm font-semibold text-ink">{Math.round(day.maximum)}° <span className="font-normal text-muted">/ {Math.round(day.minimum)}°</span></p>
      <p className="mt-1 flex items-center gap-1.5 text-xs text-sky-600"><Droplets aria-hidden="true" className="h-3.5 w-3.5" /> Prob. lluvia: {day.precipitationProbability == null ? "—" : `${day.precipitationProbability}%`}</p>
    </div>
  );
}

export default function ForecastChart({ forecast, dark = false }) {
  const chartData = forecast.map((day) => ({
    ...day,
    label: formatDay(day.date),
  }));
  const axisColor = dark ? "#9aa7bc" : "#8791a5";

  return (
    <section aria-labelledby="forecast-title" className="rounded-[26px] border border-slate-100 bg-white p-5 shadow-card sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="forecast-title" className="text-lg font-bold tracking-tight text-ink">Pronóstico de 7 días</h2>
          <p className="mt-1 text-xs text-muted">Temperatura y probabilidad de lluvia</p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-muted">
          <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-brand" /> Máxima</span>
          <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-sky-400" /> Mínima</span>
          <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-sky-200" /> Lluvia</span>
        </div>
      </div>

      <div className="mt-5 h-[245px] w-full sm:h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 12, right: 0, bottom: 0, left: -18 }}>
            <defs>
              <linearGradient id="rainFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#9bdcf5" stopOpacity={0.45} />
                <stop offset="95%" stopColor="#9bdcf5" stopOpacity={0.04} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke={dark ? "#2b354a" : "#edf0f6"} strokeDasharray="4 5" />
            <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: axisColor, fontSize: 11 }} dy={10} />
            <YAxis yAxisId="temperature" axisLine={false} tickLine={false} tick={{ fill: axisColor, fontSize: 10 }} tickFormatter={(value) => `${value}°`} width={42} />
            <YAxis yAxisId="precipitation" orientation="right" domain={[0, 100]} hide />
            <Tooltip content={<ForecastTooltip />} cursor={{ stroke: dark ? "#485674" : "#d8def6", strokeDasharray: "4 4" }} />
            <Area yAxisId="precipitation" type="monotone" dataKey="precipitationProbability" stroke="#a9e3f7" strokeWidth={1} fill="url(#rainFill)" />
            <Line yAxisId="temperature" type="monotone" dataKey="maximum" name="Máxima" stroke="#5268e8" strokeWidth={2.5} dot={{ r: 3.5, fill: "#5268e8", strokeWidth: 0 }} activeDot={{ r: 5 }} />
            <Line yAxisId="temperature" type="monotone" dataKey="minimum" name="Mínima" stroke="#58b8e4" strokeWidth={2.5} dot={{ r: 3.5, fill: "#58b8e4", strokeWidth: 0 }} activeDot={{ r: 5 }} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-5 grid grid-cols-4 gap-2 border-t border-slate-100 pt-4 sm:grid-cols-7">
        {forecast.map((day, index) => (
          <div key={day.date} className={`flex min-w-0 flex-col items-center gap-2 rounded-xl py-2 text-center ${index === 0 ? "bg-indigo-50/70" : ""}`}>
            <span className="text-[10px] font-semibold capitalize text-muted">{index === 0 ? "Hoy" : formatDay(day.date, { weekday: "short" })}</span>
            <WeatherIcon code={day.code} className="h-5 w-5 text-brand" />
            <span className="text-[11px] font-bold text-ink">{Math.round(day.maximum)}° <span className="font-medium text-slate-400">{Math.round(day.minimum)}°</span></span>
            <span className="flex items-center gap-1 text-[9px] text-sky-600"><Droplets aria-hidden="true" className="h-3 w-3" />{day.precipitationProbability == null ? "—" : `${day.precipitationProbability}%`}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
