const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

async function fetchJson(url, signal) {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Open-Meteo respondió con el estado ${response.status}.`);
  }
  return response.json();
}

export async function searchCities(query, signal) {
  const parameters = new URLSearchParams({
    name: query,
    count: "7",
    language: "es",
    format: "json",
  });
  const data = await fetchJson(`${GEOCODING_URL}?${parameters}`, signal);

  return (data.results ?? []).map((city) => ({
    id: city.id,
    name: city.name,
    admin1: city.admin1 ?? "",
    country: city.country ?? "",
    countryCode: city.country_code ?? "",
    latitude: city.latitude,
    longitude: city.longitude,
    timezone: city.timezone ?? "auto",
  }));
}

export async function fetchWeather(city, signal) {
  const parameters = new URLSearchParams({
    latitude: String(city.latitude),
    longitude: String(city.longitude),
    current: [
      "temperature_2m",
      "relative_humidity_2m",
      "apparent_temperature",
      "is_day",
      "precipitation",
      "weather_code",
      "wind_speed_10m",
    ].join(","),
    daily: [
      "weather_code",
      "temperature_2m_max",
      "temperature_2m_min",
      "precipitation_probability_max",
    ].join(","),
    timezone: city.timezone || "auto",
    forecast_days: "7",
  });
  const data = await fetchJson(`${FORECAST_URL}?${parameters}`, signal);

  if (!data.current || !data.daily?.time?.length) {
    throw new Error("Open-Meteo no devolvió un pronóstico válido para esta ciudad.");
  }

  const forecast = data.daily.time.map((date, index) => ({
    date,
    code: data.daily.weather_code[index],
    maximum: data.daily.temperature_2m_max[index],
    minimum: data.daily.temperature_2m_min[index],
    precipitationProbability: data.daily.precipitation_probability_max[index] ?? null,
  }));

  return {
    current: {
      temperature: data.current.temperature_2m,
      feelsLike: data.current.apparent_temperature,
      humidity: data.current.relative_humidity_2m,
      windSpeed: data.current.wind_speed_10m,
      precipitation: data.current.precipitation,
      code: data.current.weather_code,
      isDay: data.current.is_day === 1,
      updatedAt: data.current.time,
    },
    forecast,
    units: {
      temperature: data.current_units?.temperature_2m ?? "°C",
      windSpeed: data.current_units?.wind_speed_10m ?? "km/h",
    },
  };
}
