import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import openaiService from '../services/openaiService.js';
import googlePlacesService from '../services/googlePlacesService.js';
import weatherService from '../services/weatherService.js';
import ragService from '../services/ragService.js';

const router = express.Router();

/**
 * 🔍 Search destinations using ONLY Google Places API
 */
router.get('/destinations/search', async (req, res) => {
  try {
    const { query } = req.query;

    if (!query) {
      return res.status(400).json({
        success: false,
        error: 'Query parameter is required'
      });
    }

    // ✅ Always fetch from Google Places
    const places = await googlePlacesService.searchDestinations(query);

    res.json({
      success: true,
      source: 'google',
      data: places
    });
  } catch (error) {
    console.error('Google Places search error:', error);

    res.status(500).json({
      success: false,
      error: 'Failed to fetch places from Google API',
      message: error.message
    });
  }
});

/**
 * ✈️ Generate itinerary with RAG + OpenAI + Weather
 */
router.post('/itinerary/generate', async (req, res) => {
  try {
    const { destination, preferences } = req.body;

    if (!destination || !preferences) {
      return res.status(400).json({
        success: false,
        error: 'Destination and preferences are required'
      });
    }

    const ragContext = await ragService.retrieveContext(destination, preferences);

    // Build travel date range
    const travelDates = [];
    const startDate = new Date(preferences.startDate);
    const endDate = new Date(preferences.endDate);

    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
      travelDates.push(d.toISOString().split('T')[0]);
    }

    const weatherData = await weatherService.getWeatherForItinerary(
      destination.coordinates || [0, 0],
      travelDates
    );

    const itinerary = await openaiService.generateItinerary(preferences, ragContext);

    itinerary.days = itinerary.days.map((day, index) => ({
      ...day,
      weather: weatherData[index]?.weather || null
    }));

    itinerary.itinerary_id = uuidv4();
    itinerary.generated_at = new Date().toISOString();
    itinerary.rag_sources = ragContext.chunks.map(chunk => chunk.source);

    res.json({
      success: true,
      data: itinerary,
      metadata: {
        rag_chunks_used: ragContext.chunks.length,
        weather_data_available: weatherData.length > 0,
        generation_timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Itinerary generation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate itinerary',
      message: error.message
    });
  }
});

/**
 * 🌤️ Get current weather
 */
router.get('/weather/current', async (req, res) => {
  try {
    const { lat, lng } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({ error: 'Latitude and longitude are required' });
    }

    const weather = await weatherService.getCurrentWeather([parseFloat(lat), parseFloat(lng)]);

    res.json({
      success: true,
      data: weather
    });
  } catch (error) {
    console.error('Current weather error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get current weather',
      message: error.message
    });
  }
});

/**
 * 📅 Get weather forecast
 */
router.get('/weather/forecast', async (req, res) => {
  try {
    const { lat, lng, days = 5 } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({ error: 'Latitude and longitude are required' });
    }

    const forecast = await weatherService.getForecast(
      [parseFloat(lat), parseFloat(lng)],
      parseInt(days)
    );

    res.json({
      success: true,
      data: forecast
    });
  } catch (error) {
    console.error('Weather forecast error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get weather forecast',
      message: error.message
    });
  }
});

/**
 * 🛫 Search flights (mock - replace with Amadeus later)
 */
router.get('/flights/search', async (req, res) => {
  try {
    const { origin, destination, departureDate, returnDate, passengers = 1 } = req.query;

    if (!origin || !destination || !departureDate) {
      return res.status(400).json({
        error: 'Origin, destination, and departure date are required'
      });
    }

    const mockFlights = [
      {
        id: '1',
        airline: 'American Airlines',
        price: 450,
        currency: 'USD',
        departure: {
          airport: origin,
          time: '08:00',
          date: departureDate
        },
        arrival: {
          airport: destination,
          time: '14:30',
          date: departureDate
        },
        duration: '6h 30m',
        stops: 0
      }
    ];

    res.json({
      success: true,
      data: mockFlights,
      message: 'Mock data - integrate Amadeus API for real results'
    });
  } catch (error) {
    console.error('Flight search error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to search flights',
      message: error.message
    });
  }
});

export default router;
