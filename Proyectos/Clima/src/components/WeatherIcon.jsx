import { getWeatherIcon } from "../utils/weatherCodes.js";

export default function WeatherIcon({ code, isDay = true, className = "" }) {
  const Icon = getWeatherIcon(code, isDay);
  return <Icon aria-hidden="true" className={className} strokeWidth={1.6} />;
}
