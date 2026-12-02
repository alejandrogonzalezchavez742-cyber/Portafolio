import { configureStore } from "@reduxjs/toolkit";
import weatherReducer from "../features/weather/weatherSlice.js";
import { readWeatherPreferences, writeWeatherPreferences } from "../utils/persistence.js";

const persistedPreferences = readWeatherPreferences();

export const store = configureStore({
  reducer: {
    weather: weatherReducer,
  },
  preloadedState: {
    weather: {
      currentCity: null,
      currentWeather: null,
      forecast: [],
      status: "idle",
      error: null,
      favorites: persistedPreferences.favorites,
      history: persistedPreferences.history,
    },
  },
});

store.subscribe(() => {
  const { favorites, history } = store.getState().weather;
  writeWeatherPreferences({ favorites, history });
});
