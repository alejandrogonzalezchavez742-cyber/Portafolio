import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { fetchWeather } from "./weatherAPI.js";

function cityKey(city) {
  return `${city.name.toLocaleLowerCase("es")}|${(city.admin1 ?? "").toLocaleLowerCase("es")}|${city.country.toLocaleLowerCase("es")}`;
}

export const fetchWeatherForCity = createAsyncThunk(
  "weather/fetchWeatherForCity",
  async (city, { rejectWithValue, signal }) => {
    try {
      const weather = await fetchWeather(city, signal);
      return { city, ...weather };
    } catch (error) {
      if (error.name === "AbortError") throw error;
      return rejectWithValue(error.message || "No fue posible consultar el clima.");
    }
  },
);

const weatherSlice = createSlice({
  name: "weather",
  initialState: {
    currentCity: null,
    currentWeather: null,
    forecast: [],
    status: "idle",
    error: null,
    favorites: [],
    history: [],
  },
  reducers: {
    toggleFavorite(state, action) {
      const city = action.payload;
      const favoriteIndex = state.favorites.findIndex((favorite) => cityKey(favorite) === cityKey(city));
      if (favoriteIndex >= 0) {
        state.favorites.splice(favoriteIndex, 1);
      } else {
        state.favorites.push(city);
      }
    },
    clearHistory(state) {
      state.history = [];
    },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchWeatherForCity.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchWeatherForCity.fulfilled, (state, action) => {
        const { city, current, forecast } = action.payload;
        state.status = "succeeded";
        state.currentCity = city;
        state.currentWeather = current;
        state.forecast = forecast;
        state.error = null;
        state.history = [
          city,
          ...state.history.filter((item) => cityKey(item) !== cityKey(city)),
        ].slice(0, 6);
      })
      .addCase(fetchWeatherForCity.rejected, (state, action) => {
        if (action.meta.aborted) {
          state.status = state.currentWeather ? "succeeded" : "idle";
          return;
        }
        state.status = "failed";
        state.error = action.payload || action.error.message || "Ocurrió un error inesperado.";
      });
  },
});

export const { toggleFavorite, clearHistory } = weatherSlice.actions;
export const selectWeather = (state) => state.weather;
export const selectIsFavorite = (state, city) =>
  state.weather.favorites.some((favorite) => cityKey(favorite) === cityKey(city));

export default weatherSlice.reducer;
