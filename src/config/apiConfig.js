// API Configuration for Travel Services
export const API_CONFIG = {
  // OpenAI Configuration
  openai: {
    apiKey: import.meta.env.VITE_OPENAI_API_KEY,
    model: 'gpt-4-turbo-preview',
    embeddingModel: 'text-embedding-3-small'
  },

  // Pinecone Configuration
  pinecone: {
    apiKey: import.meta.env.VITE_PINECONE_API_KEY,
    environment: import.meta.env.VITE_PINECONE_ENVIRONMENT,
    indexName: import.meta.env.VITE_PINECONE_INDEX_NAME || 'travel-knowledge'
  },

  // Amadeus Travel API
  amadeus: {
    apiKey: import.meta.env.VITE_AMADEUS_API_KEY,
    apiSecret: import.meta.env.VITE_AMADEUS_API_SECRET,
    baseUrl: 'https://test.api.amadeus.com/v1' // Use production URL for live data
  },

  // Google Places API
  googlePlaces: {
    apiKey: import.meta.env.VITE_GOOGLE_PLACES_API_KEY,
    baseUrl: 'https://maps.googleapis.com/maps/api/place'
  },

  // OpenWeatherMap API
  openWeather: {
    apiKey: import.meta.env.VITE_OPENWEATHER_API_KEY,
    baseUrl: 'https://api.openweathermap.org/data/2.5'
  },

  // Skyscanner API (Alternative)
  skyscanner: {
    apiKey: import.meta.env.VITE_SKYSCANNER_API_KEY,
    baseUrl: 'https://partners.api.skyscanner.net/apiservices'
  },

  // Mapbox for Maps
  mapbox: {
    accessToken: import.meta.env.VITE_MAPBOX_ACCESS_TOKEN
  }
};

// API Endpoints
export const ENDPOINTS = {
  // Amadeus endpoints
  amadeus: {
    flightOffers: '/shopping/flight-offers',
    hotelOffers: '/shopping/hotel-offers',
    activities: '/shopping/activities',
    locations: '/reference-data/locations'
  },

  // Google Places endpoints
  googlePlaces: {
    search: '/nearbysearch/json',
    details: '/details/json',
    photos: '/photo',
    autocomplete: '/autocomplete/json'
  },

  // Weather endpoints
  weather: {
    current: '/weather',
    forecast: '/forecast',
    onecall: '/onecall'
  }
};