import { apiService } from './apiService';

class RAGService {
  // Ingest travel content into vector database
  async ingestTravelContent(documents) {
    try {
      const response = await apiService.ingestContent(documents);
      console.log(response.message);
    } catch (error) {
      console.error('Error ingesting content:', error);
      throw error;
    }
  }

  // Retrieve relevant context for a query
  async retrieveContext(query, filters = {}) {
    try {
      const response = await apiService.retrieveContext(query, filters);
      return response.context;
    } catch (error) {
      console.error('Error retrieving context:', error);
      return this.getMockContext(query);
    }
  }

  // Generate travel itinerary using RAG
  async generateItinerary(destination, preferences, context = []) {
    try {
      const response = await apiService.generateItinerary({
        destination,
        days: preferences.days,
        budget: preferences.budget,
        preferences: preferences.preferences,
        travelStyle: preferences.travelStyle,
        groupSize: preferences.groupSize
      });
      
      return response.itinerary;
    } catch (error) {
      console.error('Error generating itinerary:', error);
      return this.generateFallbackItinerary(destination, preferences);
    }
  }

  generateFallbackItinerary(destination, preferences) {
    // Fallback itinerary when AI is not available
    return {
      destination,
      days: Array.from({ length: preferences.days }, (_, i) => ({
        day: i + 1,
        activities: [
          {
            time: '09:00',
            description: `Explore ${destination} highlights`,
            type: 'sightseeing',
            cost: 50
          },
          {
            time: '12:00',
            description: 'Local cuisine lunch',
            type: 'dining',
            cost: 25
          },
          {
            time: '15:00',
            description: 'Cultural activities',
            type: 'culture',
            cost: 30
          }
        ]
      })),
      sources: []
    };
  }

  getMockContext(query) {
    // Mock context for development/fallback
    return [
      {
        content: `${query} is a popular destination known for its rich culture, beautiful landscapes, and friendly locals. Best visited during the dry season for optimal weather conditions.`,
        metadata: { source: 'Travel Guide', title: 'Destination Overview' },
        source: 'Mock Travel Database'
      }
    ];
  }
}

export const ragService = new RAGService();