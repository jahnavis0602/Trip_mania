import axios from 'axios';

class GooglePlacesService {
  constructor() {
    this.apiKey = process.env.GOOGLE_PLACES_API_KEY;
    this.baseUrl = 'https://maps.googleapis.com/maps/api';

    // Debug: Verify API key is loaded
    if (!this.apiKey) {
      console.warn('⚠️ GOOGLE_PLACES_API_KEY is missing. Using mock data.');
    } else {
      console.log('✅ Google Places API Key loaded.');
    }
  }

  /**
   * 🔍 Search destinations using Google Places Text Search API
   */
  async searchDestinations(query) {
    try {
      if (!this.apiKey) {
        return this.getMockDestinations(query);
      }

      const response = await axios.get(`${this.baseUrl}/place/textsearch/json`, {
        params: {
          query: query, // ✅ Just use the query text
          key: this.apiKey
        }
      });

      // Debug: Log raw response
      console.log('🌍 Google Places API response:', JSON.stringify(response.data, null, 2));

      if (response.data.status !== 'OK') {
        console.warn(
          '⚠️ Google Places API warning:',
          response.data.status,
          response.data.error_message || ''
        );
        return [];
      }

      // Map results
      const destinations = response.data.results.slice(0, 6).map(place => ({
        id: place.place_id,
        name: place.name,
        address: place.formatted_address,
        coordinates: [place.geometry.location.lat, place.geometry.location.lng],
        rating: place.rating || 0,
        types: place.types,
        placeId: place.place_id,
        imageUrl: place.photos?.[0]
          ? this.getPlacePhoto(place.photos[0].photo_reference)
          : this.getDefaultImage()
      }));

      return destinations;
    } catch (error) {
      console.error('❌ Google Places Search Error:', error.response?.data || error.message);
      return [];
    }
  }

  /**
   * 📍 Get place details
   */
  async getPlaceDetails(placeId) {
    try {
      const response = await axios.get(`${this.baseUrl}/place/details/json`, {
        params: {
          place_id: placeId,
          fields: 'geometry,photos,price_level,rating,formatted_address,name,types',
          key: this.apiKey
        }
      });
      return response.data.result || {};
    } catch (error) {
      console.error('❌ Place Details Error:', error.message);
      return {};
    }
  }

  /**
   * 🖼️ Get place photo
   */
  getPlacePhoto(photoReference) {
    if (!photoReference || !this.apiKey) {
      return this.getDefaultImage();
    }
    return `${this.baseUrl}/place/photo?maxwidth=800&photoreference=${photoReference}&key=${this.apiKey}`;
  }

  /**
   * 🖼️ Default image if photo not available
   */
  getDefaultImage() {
    const defaultImages = [
      'https://images.pexels.com/photos/1388030/pexels-photo-1388030.jpeg',
      'https://images.pexels.com/photos/1371360/pexels-photo-1371360.jpeg',
      'https://images.pexels.com/photos/1388031/pexels-photo-1388031.jpeg'
    ];
    return defaultImages[Math.floor(Math.random() * defaultImages.length)];
  }

  /**
   * 🏙️ Mock destinations (fallback)
   */
  getMockDestinations(query) {
    const mockData = [
      {
        id: 'mock_paris',
        name: 'Paris',
        country: 'France',
        description: 'The City of Light...',
        imageUrl:
          'https://images.pexels.com/photos/161853/paris-sunset-france-monument-161853.jpeg',
        averageCost: 120,
        bestTimeToVisit: ['Apr-Jun', 'Sep-Nov'],
        coordinates: [48.8566, 2.3522]
      },
      {
        id: 'mock_tokyo',
        name: 'Tokyo',
        country: 'Japan',
        description: 'A vibrant metropolis...',
        imageUrl:
          'https://images.pexels.com/photos/161251/senso-ji-temple-japan-kyoto-scenery-161251.jpeg',
        averageCost: 100,
        bestTimeToVisit: ['Mar-May', 'Sep-Nov'],
        coordinates: [35.6762, 139.6503]
      },
      {
        id: 'mock_newyork',
        name: 'New York',
        country: 'United States',
        description: 'The Big Apple...',
        imageUrl:
          'https://images.pexels.com/photos/290386/pexels-photo-290386.jpeg',
        averageCost: 150,
        bestTimeToVisit: ['Apr-Jun', 'Sep-Nov'],
        coordinates: [40.7128, -74.0060]
      }
    ];
    return mockData.filter(
      dest =>
        dest.name.toLowerCase().includes(query.toLowerCase()) ||
        dest.country.toLowerCase().includes(query.toLowerCase())
    );
  }
}

export default new GooglePlacesService();
