// src/services/apiService.js
import { auth } from "../config/firebase";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3001/api";

console.log("🔥 VITE_API_BASE_URL =", import.meta.env.VITE_API_BASE_URL);
console.log("🔥 API_BASE_URL =", API_BASE_URL);

/* -------------------------------------------------------------------------- */
/* 🔹 Firebase Token Helper                                                   */
/* -------------------------------------------------------------------------- */
async function getAuthToken(retries = 3) {
  try {
    const user = auth.currentUser;

    if (!user) {
      console.warn("⚠️ No Firebase user found, waiting for auth...");
      if (retries > 0) {
        await new Promise((r) => setTimeout(r, 1000));
        return getAuthToken(retries - 1);
      }
      return null;
    }

    const token = await user.getIdToken();
    return token;
  } catch (error) {
    console.error("⚠️ Error getting Firebase token:", error);
    return null;
  }
}

/* -------------------------------------------------------------------------- */
/* 🔹 Unified Response Handler                                                */
/* -------------------------------------------------------------------------- */
async function handleResponse(response, label = "API") {
  let data = null;

  try {
    data = await response.json();
  } catch (err) {
    console.warn("⚠ JSON parse failed for", label);
  }

  if (!response.ok) {
    const errorPayload = data || { message: `${label} request failed` };
    console.error(`❌ [${label} Error]:`, response.status, errorPayload);

    // ⬅️ Return full backend JSON error
    throw {
      ...errorPayload,
      status: response.status,
      isApiError: true,
    };
  }

  return data;
}


/* -------------------------------------------------------------------------- */
/* 🌍 API SERVICE OBJECT                                                      */
/* -------------------------------------------------------------------------- */
const apiService = {
  /* ------------------------ Generic Helpers ------------------------ */
  async get(endpoint, token = null) {
    const headers = {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };

    const res = await fetch(`${API_BASE_URL}${endpoint}`, { headers });
    return handleResponse(res, "GET");
  },

  async post(endpoint, data, token = null) {
    const headers = {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };

    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: "POST",
      headers,
      body: JSON.stringify(data),
    });
    return handleResponse(res, "POST");
  },

  async put(endpoint, data, token = null) {
    const headers = {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };

    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: "PUT",
      headers,
      body: JSON.stringify(data),
    });
    return handleResponse(res, "PUT");
  },

  async delete(endpoint, token = null) {
    const headers = {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };

    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: "DELETE",
      headers,
    });
    return handleResponse(res, "DELETE");
  },

  /* ------------------------ ✈️ Flights ------------------------ */
  async searchFlights({ from, to, departure, passengers = 1, class: travelClass = "ECONOMY" }) {
    if (!from || !to) {
      console.warn("⚠️ Missing 'from' or 'to' for flight search.");
      return { flights: [] };
    }

    const payload = {
      from,
      to,
      departure: departure || new Date().toISOString().split("T")[0],
      passengers,
      class: travelClass.toUpperCase(),
    };

    console.log("✈️ [API] Searching flights with:", payload);

    const res = await fetch(`${API_BASE_URL}/travel/flights/search`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    return handleResponse(res, "Flights");
  },

  /* ------------------------ 🏨 Hotels ------------------------ */
  async searchHotels({ location, checkIn }) {
    if (!location) {
      console.warn("⚠️ Missing 'location' for hotel search.");
      return { hotels: [] };
    }

    const payload = {
      location,
      checkIn: checkIn || new Date().toISOString().split("T")[0],
    };

    console.log("🏨 [API] Searching hotels with:", payload);

    const res = await fetch(`${API_BASE_URL}/travel/hotels/search`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return handleResponse(res, "Hotels");
  },

  /* ------------------------ ☁️ Weather ------------------------ */
  async getWeatherForecast({ location, days = 5 }) {
    try {
      const res = await fetch(`${API_BASE_URL}/travel/weather/forecast`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ location, days }),
      });

      if (!res.ok) {
        console.warn("Weather API failed, continuing without weather");
        return { forecast: null };
      }
      const data = await res.json();
      console.log("🌤️ Weather data fetched:", data);
      return data;
    } catch (error) {
      console.error("Weather fetch error:", error);
      throw new Error("Failed to fetch weather data");
    }
  },

  /* ------------------------ 🧳 Trips (Protected) ------------------------ */
  async saveTrip(tripData, isManualSave = false) {
    const token = await getAuthToken();
    if (!token) throw new Error("User not authenticated");

    const payload = {
      title: tripData.title,
      destination: tripData.destination,
      itinerary: tripData.itinerary,
      startDate: tripData.startDate || null,
      endDate: tripData.endDate || null,
      budget: tripData.budget ?? 0,
      groupSize: tripData.groupSize || 1,
      status: isManualSave ? "saved" : "generated",
    };

    console.log("🧭 [API] Saving trip:", payload);

    return this.post("/trips", payload, token);
  },

  async updateTrip(tripId, data) {
    const token = await getAuthToken();
    if (!token) throw new Error("User not authenticated");

    return this.put(`/trips/${tripId}`, data, token);
  },

  async getTrips() {
    try {
      console.log("🔐 [API] Preparing to fetch trips...");

      const waitForAuthUser = async (timeout = 5000) => {
        const start = Date.now();
        while (!auth.currentUser && Date.now() - start < timeout) {
          await new Promise((res) => setTimeout(res, 200));
        }
        return auth.currentUser;
      };

      const user = await waitForAuthUser();
      if (!user) throw new Error("Firebase user not ready");

      const token = await user.getIdToken();
      if (!token) throw new Error("No valid Firebase token found");

      console.log("✅ Firebase token fetched, sending GET /trips");

      const res = await fetch(`${API_BASE_URL}/trips`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        const text = await res.text();
        console.error("❌ [GET /trips] Failed:", res.status, text);
        throw new Error(`Trips fetch failed (${res.status})`);
      }

      const json = await res.json();
      console.log("📦 [GET /trips] Response:", json);
      return json;
    } catch (err) {
      console.error("⚠️ getTrips() error:", err);
      throw err;
    }
  },

  async getTripById(tripId) {
    const token = await getAuthToken();
    if (!token) throw new Error("User not authenticated");
    return this.get(`/trips/${tripId}`, token);
  },

  async deleteTrip(tripId) {
    const token = await getAuthToken();
    if (!token) throw new Error("User not authenticated");
    return this.delete(`/trips/${tripId}`, token);
  },
};

export default apiService;
