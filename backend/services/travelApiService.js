// backend/services/travelApiService.js
import axios from "axios";
import dotenv from "dotenv";
dotenv.config();

/* -----------------------------------------
  1️⃣ Weather Forecast Service
------------------------------------------ */
export async function getWeatherForecast({ location, days = 5 }) {
  try {
    const GEO_API_KEY = process.env.GEOAPIFY_API_KEY;

    // First try Geoapify for robust geocoding
    let coords = null;

    try {
      const geoUrl = `https://api.geoapify.com/v1/geocode/search?text=${encodeURIComponent(
        location
      )}&apiKey=${GEO_API_KEY}`;

      const geoRes = await axios.get(geoUrl);
      const g = geoRes?.data?.features?.[0];

      if (g) {
        coords = {
          lat: g.properties.lat,
          lon: g.properties.lon,
          country: g.properties.country,
        };
      }
    } catch {
      console.warn("Geoapify lookup failed, switching to Open-Meteo");
    }

    // Fallback: Open-Meteo geocoding
    if (!coords) {
      const omUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
        location
      )}&count=1`;

      const { data } = await axios.get(omUrl);

      if (data?.results?.length) {
        const r = data.results[0];
        coords = {
          lat: r.latitude,
          lon: r.longitude,
          country: r.country,
        };
      }
    }

    if (!coords) {
      return {
        location,
        coordinates: null,
        forecast: null,
      };
    }

    const { lat, lon } = coords;

    const wUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,weathercode&forecast_days=${days}&timezone=auto`;
    const { data } = await axios.get(wUrl);

    return {
      location,
      coordinates: coords,
      forecast: data.daily,
    };
  } catch (err) {
    console.error("Weather fetch error:", err.message);
    return {
      location,
      coordinates: null,
      forecast: null,
    };
  }
}

/* -----------------------------------------
  2️⃣ Hotels — keep your RapidAPI version
------------------------------------------ */
export async function searchHotels({ location }) {
  try {
    const response = await axios.get(
      "https://booking-com.p.rapidapi.com/v1/hotels/locations",
      {
        params: { name: location, locale: "en-gb" },
        headers: {
          "x-rapidapi-key": process.env.RAPID_API_KEY,
          "x-rapidapi-host": "booking-com.p.rapidapi.com",
        },
      }
    );

    const destId = response.data?.[0]?.dest_id;
    if (!destId) return { hotels: [] };

    const { data } = await axios.get(
      "https://booking-com.p.rapidapi.com/v1/hotels/search",
      {
        params: {
          dest_id: destId,
          checkin_date: "2025-01-01",
          checkout_date: "2025-01-02",
          adults_number: 1,
          order_by: "popularity",
        },
        headers: {
          "x-rapidapi-key": process.env.RAPID_API_KEY,
          "x-rapidapi-host": "booking-com.p.rapidapi.com",
        },
      }
    );

    return { hotels: data?.result || [] };
  } catch (err) {
    console.error("Hotel fetch error:", err.message);
    return { hotels: [] };
  }
}

/* -----------------------------------------
  Export unified service
------------------------------------------ */
export const travelApiService = {
  getWeatherForecast,
  searchHotels,
};
