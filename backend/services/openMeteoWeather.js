import axios from "axios";

export async function getWeatherForecast({ location, days }) {
  try {
    // STEP 1 — Geocode from Open-Meteo
    const geo = await axios.get(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
        location
      )}&count=1`
    );

    if (!geo.data?.results?.length) {
      return { error: "Location not found" };
    }

    const { latitude: lat, longitude: lon, country } = geo.data.results[0];

    // STEP 2 — Weather forecast
    const weather = await axios.get(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,weathercode&timezone=auto&forecast_days=${days}`
    );

    return {
      location,
      country,
      coordinates: { lat, lon },
      forecast: weather.data.daily,
    };
  } catch (err) {
    console.error("🔥 OpenMeteo Weather Error:", err.message);
    return { error: "Failed to fetch weather" };
  }
}
