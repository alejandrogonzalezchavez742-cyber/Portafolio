const STORAGE_KEY = "clima-preferences-v1";
const THEME_STORAGE_KEY = "clima-theme-v1";

function isCity(value) {
  return (
    value !== null &&
    typeof value === "object" &&
    typeof value.name === "string" &&
    typeof value.country === "string" &&
    Number.isFinite(value.latitude) &&
    Number.isFinite(value.longitude)
  );
}

export function readWeatherPreferences() {
  try {
    const storedValue = localStorage.getItem(STORAGE_KEY);
    if (!storedValue) return { favorites: [], history: [] };

    const parsedValue = JSON.parse(storedValue);
    if (parsedValue === null || typeof parsedValue !== "object") {
      throw new Error("Las preferencias guardadas no tienen un formato válido.");
    }

    return {
      favorites: Array.isArray(parsedValue.favorites) ? parsedValue.favorites.filter(isCity) : [],
      history: Array.isArray(parsedValue.history) ? parsedValue.history.filter(isCity).slice(0, 6) : [],
    };
  } catch (error) {
    console.warn("No se pudieron leer las preferencias guardadas de Clima.", error);
    return { favorites: [], history: [] };
  }
}

export function writeWeatherPreferences(preferences) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
  } catch (error) {
    console.error("No se pudieron guardar las preferencias de Clima.", error);
  }
}

export function readThemePreference() {
  try {
    const storedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    if (storedTheme === "light" || storedTheme === "dark") return storedTheme;
  } catch (error) {
    console.warn("No se pudo leer la preferencia de tema de Clima.", error);
  }

  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function writeThemePreference(theme) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch (error) {
    console.error("No se pudo guardar la preferencia de tema de Clima.", error);
  }
}
