// src/services/ragService.js
import OpenAIService from './openaiService.js'; // ESM import for OpenAI

class RAGService {
  constructor() {
    // Mock vector database - in production, replace with Pinecone/Qdrant/Weaviate
    this.vectorStore = this.initializeMockData();
    this.embeddingCache = new Map();
  }

  // Initialize mock data
  initializeMockData() {
    return {
      paris: [
        {
          id: 'paris_louvre_1',
          content: "The Louvre Museum is open Tuesday-Sunday 09:00-18:00, closed Mondays. Pre-booking is highly recommended to avoid long queues. Best visited in the morning (9-11 AM) or late afternoon (4-6 PM). The museum houses the Mona Lisa, Venus de Milo, and thousands of other masterpieces. Allow 3-4 hours minimum for a comprehensive visit. Wheelchair accessible.",
          source: 'official_louvre_site',
          relevance: 0.95,
          metadata: { 
            category: 'museum', 
            location: '1st_arrondissement', 
            rating: 4.8,
            cost_level: 3,
            duration_hours: 4
          },
          embedding: this.generateMockEmbedding('louvre museum paris art history mona lisa')
        },
        {
          id: 'paris_seine_cruise_1',
          content: "Seine river cruise companies: Bateaux Parisiens offers evening dinner cruises with excellent views of illuminated monuments. Rating 4.3/5, price €79-120. Departs every 30 minutes from Pont de l'Alma. Book in advance during peak season (May-September). 2-hour cruise includes dinner and wine. Vegetarian options available.",
          source: 'tripadvisor_reviews',
          relevance: 0.89,
          metadata: { 
            category: 'cruise', 
            location: 'seine_river', 
            rating: 4.3,
            cost_level: 3,
            duration_hours: 2
          },
          embedding: this.generateMockEmbedding('seine cruise paris evening dinner boat tour')
        },
        {
          id: 'paris_marais_dining_1',
          content: "Local tip: Avoid tourist traps around Champs-Élysées. Best authentic experiences in Le Marais district - try L'As du Fallafel (34 Rue des Rosiers, €8-12) for the famous fallafel, and Breizh Café (109 Rue Vieille du Temple) for creative crêpes. Le Marais offers charming cobblestone streets, historic Jewish quarter, and trendy boutiques. Best explored on foot, allow 3-4 hours.",
          source: 'local_food_blog',
          relevance: 0.82,
          metadata: { 
            category: 'dining', 
            location: 'le_marais', 
            rating: 4.6,
            cost_level: 2,
            duration_hours: 3
          },
          embedding: this.generateMockEmbedding('marais paris dining local authentic cafe food')
        },
        {
          id: 'paris_eiffel_tower_1',
          content: "Eiffel Tower: Best photos from Trocadéro Gardens across the river. Avoid crowds by visiting early morning (8 AM) or evening for sunset (7-8 PM in summer). Skip the line tickets available online. Elevator to top costs €25, second floor €16. Stairs to second floor €10 (fitness required). Restaurant 58 Tour Eiffel offers dining with views but book months ahead.",
          source: 'travel_guide_2024',
          relevance: 0.93,
          metadata: { 
            category: 'attraction', 
            location: 'champ_de_mars', 
            rating: 4.7,
            cost_level: 3,
            duration_hours: 2
          },
          embedding: this.generateMockEmbedding('eiffel tower paris iconic landmark views photos') 
        }
      ]
    };
  }

  // Mock embedding generator
  generateMockEmbedding(text) {
    // Return a simple fixed-length array for demo
    return Array(10).fill().map((_, i) => (i + 1) * 0.1);
  }

  // Retrieve context based on destination query
  retrieveContext(destination, preferences, limit = 5) {
    const key = destination.name.toLowerCase();
    const chunks = this.vectorStore[key] || [];
    return {
      destination,
      chunks: chunks.slice(0, limit)
    };
  }

  // Global search across all destinations
  globalSearch(query, limit = 10) {
    const results = [];
    Object.values(this.vectorStore).forEach(chunks => {
      chunks.forEach(c => {
        if (c.content.toLowerCase().includes(query.toLowerCase())) {
          results.push(c);
        }
      });
    });
    return results.slice(0, limit);
  }

  // Ingest new content into the mock database
  async ingestContent(content, source, metadata = {}) {
    const id = `chunk_${Date.now()}`;
    const embedding = await OpenAIService.generateEmbedding(content);
    const chunk = { id, content, source, embedding, metadata };
    
    const key = metadata.destination?.toLowerCase() || 'general';
    if (!this.vectorStore[key]) this.vectorStore[key] = [];
    this.vectorStore[key].push(chunk);
    
    return id;
  }
}

// Default export for ESM
export default new RAGService();
