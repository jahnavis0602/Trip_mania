import { apiService } from './apiService';

class TravelApiService {
  // Flight Search
  async searchFlights(searchParams) {
    try {
      const response = await apiService.searchFlights({
        origin: searchParams.origin,
        destination: searchParams.destination,
        departureDate: searchParams.departureDate,
        returnDate: searchParams.returnDate,
        adults: searchParams.adults || 1
      });
      
      return response.flights;
    } catch (error) {
      console.error('Flight search error:', error);
      return this.getMockFlights(searchParams);
    }
  }

  // Hotel Search
  async searchHotels(searchParams) {
    try {
      const response = await apiService.searchHotels({
        cityCode: searchParams.cityCode,
        checkIn: searchParams.checkIn,
        checkOut: searchParams.checkOut,
        adults: searchParams.adults || 1
      });
      
      return response.hotels;
    } catch (error) {
      console.error('Hotel search error:', error);
      return this.getMockHotels(searchParams);
    }
  }

  // Places Search using Google Places API
  async searchPlaces(query, location) {
    try {
      const response = await apiService.searchPlaces(query, location);
      return response.places;
    } catch (error) {
      console.error('Places search error:', error);
      return this.getMockPlaces(query);
    }
  }

  // Weather Information
  async getWeatherForecast(location, days = 7) {
    try {
      const response = await apiService.getWeatherForecast(location, days);
      return response.weather;
    } catch (error) {
      console.error('Weather forecast error:', error);
      return this.getMockWeather(days);
    }
  }

  // Mock data fallbacks
  getMockFlights(searchParams) {
    return [
      {
        id: 'mock-flight-1',
        price: '899',
        currency: 'USD',
        departure: { airport: searchParams.origin, time: '2024-03-15T10:30:00' },
        arrival: { airport: searchParams.destination, time: '2024-03-15T18:45:00' },
        airline: 'Emirates',
        duration: 'PT8H15M'
      }
    ];
  }

  getMockHotels(searchParams) {
    return [
      {
        id: 'mock-hotel-1',
        name: 'Grand Resort & Spa',
        rating: 4.5,
        price: '320',
        currency: 'USD',
        address: `${searchParams.cityCode} City Center`,
        amenities: ['Pool', 'Spa', 'WiFi', 'Restaurant'],
        photos: []
      }
    ];
  }

  getMockPlaces(query) {
    return [
      {
        id: 'mock-place-1',
        name: `Popular ${query} Attraction`,
        rating: 4.3,
        address: 'City Center',
        types: ['tourist_attraction'],
        photos: [],
        priceLevel: 2
      }
    ];
  }

  getMockWeather(days) {
    return {
      current: {
        temperature: 25,
        description: 'Partly cloudy',
        humidity: 65,
        windSpeed: 10
      },
      forecast: Array.from({ length: days }, (_, i) => ({
        date: new Date(Date.now() + i * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        temperature: { min: 20 + i, max: 28 + i },
        description: 'Sunny',
        humidity: 60,
        precipitation: 10
      }))
    };
  }
}

export const travelApiService = new TravelApiService();