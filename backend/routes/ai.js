import express from 'express';
import { body, validationResult } from 'express-validator';
import OpenAIService from '../services/openaiService.js'; // Use singleton
import ragService from '../services/ragService.js';

const router = express.Router();

// Validation middleware
const validateItineraryRequest = [
  body('destination').notEmpty().trim().isLength({ min: 2, max: 100 }),
  body('days').isInt({ min: 1, max: 30 }),
  body('budget').isInt({ min: 100, max: 100000 }),
  body('preferences').isArray().optional(),
  body('travelStyle').isIn(['budget', 'balanced', 'luxury', 'backpacker', 'family']),
  body('groupSize').isInt({ min: 1, max: 20 }).optional()
];

// Generate AI itinerary
router.post('/generate-itinerary', validateItineraryRequest, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { destination, days, budget, preferences, travelStyle, groupSize } = req.body;

    // Step 1: Retrieve contextual information using RAG
    const context = await ragService.retrieveContext(
      `${destination} travel guide attractions activities`,
      { destination: destination.toLowerCase() }
    );

    // Step 2: Generate itinerary using OpenAIService
    const itinerary = await OpenAIService.generateItinerary({
      destination: { name: destination, country: 'N/A' },
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      budget,
      pace: travelStyle,
      groupType: 'group',
      groupSize: groupSize || 1,
      preferences: preferences || [],
      accommodationType: 'hotel',
      transportPreference: 'public'
    }, context);

    res.json({
      success: true,
      itinerary,
      metadata: {
        generatedAt: new Date().toISOString(),
        preferences,
        budget,
        travelStyle
      }
    });

  } catch (error) {
    console.error('AI itinerary generation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate itinerary',
      fallback: generateFallbackItinerary(req.body.destination, req.body.days)
    });
  }
});

// Get AI recommendations
router.post('/recommendations', async (req, res) => {
  try {
    const { preferences, destination } = req.body;

    // Fallback if API key is missing
    if (!process.env.OPENAI_API_KEY) {
      return res.json({
        success: true,
        recommendations: [
          {
            type: 'sightseeing',
            title: `Explore ${destination || 'destination'}`,
            description: 'Fallback recommendation due to missing API key',
            confidence: 0.5
          }
        ]
      });
    }

    const prompt = `Based on these travel preferences: ${preferences?.join(', ') || 'general travel'} 
    and destination: ${destination || 'any'}, provide 5 personalized travel recommendations.
    Format as JSON array with: type, title, description, confidence (0-1).`;

    const response = await OpenAIService.client.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.8,
      max_tokens: 1000
    });

    const recommendations = JSON.parse(response.choices[0].message.content);

    res.json({
      success: true,
      recommendations
    });

  } catch (error) {
    console.error('AI recommendations error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get recommendations'
    });
  }
});

// Fallback itinerary generator
function generateFallbackItinerary(destination, days) {
  return {
    destination,
    days: Array.from({ length: days }, (_, i) => ({
      day: i + 1,
      activities: [
        { time: '09:00', description: `Explore ${destination || 'destination'} highlights`, type: 'sightseeing', cost: 50 },
        { time: '12:00', description: 'Local cuisine lunch', type: 'dining', cost: 25 },
        { time: '15:00', description: 'Cultural activities', type: 'culture', cost: 30 }
      ]
    })),
    sources: []
  };
}

export default router;
