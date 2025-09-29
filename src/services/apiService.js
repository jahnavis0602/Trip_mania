import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(`🚀 API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('❌ API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    console.log(`✅ API Response: ${response.config.url} - ${response.status}`);
    return response;
  },
  (error) => {
    console.error('❌ API Response Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

class ApiService {
  // AI Services
  async generateItinerary(data) {
    try {
      const response = await api.post('/ai/generate-itinerary', data);
      return response.data;
    } catch (error) {
      console.error('Generate itinerary error:', error);
      throw new Error('Failed to generate itinerary');
    }
  }

  async getRecommendations(preferences, destination) {
    try {
      const response = await api.post('/ai/recommendations', {
        preferences,
        destination
      });
      return response.data;
    } catch (error) {
      console.error('Get recommendations error:', error);
      throw new Error('Failed to get recommendations');
    }
  }

  // Travel Services
  async searchFlights(searchParams) {
    try {
      const response = await api.post('/travel/flights/search', searchParams);
      return response.data;
    } catch (error) {
      console.error('Search flights error:', error);
      throw new Error('Failed to search flights');
    }
  }

  async searchHotels(searchParams) {
    try {
      const response = await api.post('/travel/hotels/search', searchParams);
      return response.data;
    } catch (error) {
      console.error('Search hotels error:', error);
      throw new Error('Failed to search hotels');
    }
  }

  async searchPlaces(query, location) {
    try {
      const response = await api.post('/travel/places/search', {
        query,
        location
      });
      return response.data;
    } catch (error) {
      console.error('Search places error:', error);
      throw new Error('Failed to search places');
    }
  }

  async getWeatherForecast(location, days = 7) {
    try {
      const response = await api.post('/travel/weather/forecast', {
        location,
        days
      });
      return response.data;
    } catch (error) {
      console.error('Get weather forecast error:', error);
      throw new Error('Failed to get weather forecast');
    }
  }

  // RAG Services
  async retrieveContext(query, filters = {}) {
    try {
      const response = await api.post('/rag/context', {
        query,
        filters
      });
      return response.data;
    } catch (error) {
      console.error('Retrieve context error:', error);
      throw new Error('Failed to retrieve context');
    }
  }

  async ingestContent(documents) {
    try {
      const response = await api.post('/rag/ingest', {
        documents
      });
      return response.data;
    } catch (error) {
      console.error('Ingest content error:', error);
      throw new Error('Failed to ingest content');
    }
  }
}

export const apiService = new ApiService();