// src/services/travelApiService.js
import apiService from "./apiService";
import { getIATACode } from "../utils/iataUtils";
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const travelApiService = {

  searchFlights: async ({ from, to, departure, passengers }) => {
    const payload = { from, to, departure, passengers };

    console.log("🛫 Sending flight search payload:", payload);

    const res = await fetch(`${API_BASE_URL}/travel/flights/search`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    let data;
    try {
      data = await res.json();
    } catch (e) {
      console.error("❌ Flight API returned invalid JSON:", e);
      return { flights: [] };
    }

    console.log("🛬 Flight response:", data);

    // 🔐 ALWAYS return a stable object with flights:[]
    return {
      flights: Array.isArray(data?.flights)
        ? data.flights
        : Array.isArray(data?.data?.flightOffers)
          ? data.data.flightOffers
          : [],
    };
  },


  // 🏨 Search Hotels
  async searchHotels(params) {
    try {
      const response = await apiService.searchHotels(params);
      return response;
    } catch (error) {
      console.error("❌ Hotel search error:", error);
      throw new Error("Failed to fetch hotel data");
    }
  },

  // ☁️ Get Weather Forecast
  async getWeatherForecast({ location, days = 7 }) {
    try {
      if (!location || location.trim() === "") {
        console.warn("⚠ Weather lookup skipped: No valid location.");
        return {
          location: null,
          coordinates: null,
          forecast: null,
        };
      }

      const response = await apiService.post(
        "/travel/weather/forecast",
        { location, days }
      );

      if (response?.error) {
        console.warn("⚠ Backend returned weather error:", response.error);
        return {
          location,
          coordinates: null,
          forecast: null,
        };
      }

      return response;

    } catch (error) {
      console.error("❌ Weather forecast fetch error:", error);
      return {
        location,
        coordinates: null,
        forecast: null,
      };
    }
  },

  // 📅 Generate Smart Itinerary
  async generateItinerary(params) {
    try {
      const response = await apiService.post("/travel/itinerary", params);
      return response;
    } catch (error) {
      console.error("❌ Itinerary generation error:", error);
      throw new Error("Failed to generate itinerary");
    }
  },

  // 🌍 Search Destinations
  async searchDestinations(query) {
    try {
      const response = await apiService.get(`/travel/destinations`, {
        params: { query },
      });
      return response;
    } catch (error) {
      console.error("❌ Destination search error:", error);
      throw new Error("Failed to fetch destination data");
    }
  },

  // 🚗 Nearby attractions
  async getNearbyAttractions(location) {
    try {
      const response = await apiService.post("/travel/nearby", { location });
      return response;
    } catch (error) {
      console.error("❌ Nearby attractions fetch error:", error);
      throw new Error("Failed to fetch nearby attractions");
    }
  },
};
