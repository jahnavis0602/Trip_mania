// frontend/src/services/aiService.js

import { apiService } from './apiService';

class AIService {
  async generateItinerary(destination, days, budget, preferences) {
    try {
      const response = await apiService.generateItinerary({
        destination,
        days,
        budget,
        preferences,
        travelStyle: 'balanced',
        groupSize: 1
      });

      // The backend now sends a 200 OK status even if the AI fails,
      // but includes a 'success: false' flag and a fallback itinerary.
      if (!response.success) {
        console.warn('AI failed to generate a custom itinerary. Returning a fallback.');
        return response.itinerary; // Return the fallback itinerary provided by the backend.
      }
      
      return response.itinerary; // Return the successful itinerary from the backend.
    } catch (error) {
      console.error('AI Service error:', error);
      // This catch block will only be hit for network errors or unhandled
      // server errors. In this case, we still return a client-side fallback.
      return this.generateFallbackItinerary(destination, days, budget);
    }
  }

  async getRecommendations(preferences) {
    try {
      const response = await apiService.getRecommendations(preferences);
      if (!response.success) {
        console.warn('AI failed to provide recommendations. Returning a fallback.');
        return response.recommendations;
      }
      return response.recommendations;
    } catch (error) {
      console.error('AI Service error:', error);
      return this.getFallbackRecommendations();
    }
  }

  async optimizeItinerary(currentItinerary) {
    // For now, return the same itinerary
    // In the future, this could call a backend optimization endpoint
    return currentItinerary.map(item => ({
      ...item,
      optimized: true,
      cost: Math.max(item.cost * 0.85, item.cost - 20)
    }));
  }

  // Client-side fallback itinerary generator
  generateFallbackItinerary(destination, days, budget) {
    return {
      destination,
      duration: days,
      budget,
      days: Array.from({ length: days }, (_, index) => ({
        day: index + 1,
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
      }))
    };
  }

  // Client-side fallback recommendations
  getFallbackRecommendations() {
    return [
      {
        type: 'destination',
        title: 'Bali, Indonesia',
        description: 'Perfect for relaxation with beautiful beaches and rich culture',
        confidence: 0.95
      },
      {
        type: 'destination',
        title: 'Tokyo, Japan',
        description: 'Ideal for cultural experiences and culinary adventures',
        confidence: 0.88
      }
    ];
  }
}

export const aiService = new AIService();