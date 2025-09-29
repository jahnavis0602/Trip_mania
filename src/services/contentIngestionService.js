import axios from 'axios';
import { ragService } from './ragService';

class ContentIngestionService {
  constructor() {
    this.sources = [
      'https://www.lonelyplanet.com',
      'https://www.tripadvisor.com',
      'https://www.timeout.com',
      'https://www.cntraveler.com'
    ];
  }

  // Ingest travel content from various sources
  async ingestTravelContent(destinations = []) {
    console.log('Starting content ingestion for destinations:', destinations);
    
    const documents = [];
    
    for (const destination of destinations) {
      try {
        // Ingest from multiple sources
        const wikiContent = await this.scrapeWikipediaContent(destination);
        const blogContent = await this.scrapeTravelBlogs(destination);
        const poiContent = await this.collectPOIData(destination);
        
        documents.push(...wikiContent, ...blogContent, ...poiContent);
      } catch (error) {
        console.error(`Error ingesting content for ${destination}:`, error);
      }
    }

    // Add sample travel content for development
    documents.push(...this.getSampleTravelContent());

    // Ingest into vector database
    await ragService.ingestTravelContent(documents);
    
    console.log(`Ingested ${documents.length} documents`);
    return documents.length;
  }

  // Scrape Wikipedia content for destinations
  async scrapeWikipediaContent(destination) {
    try {
      const response = await axios.get(
        `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(destination)}`
      );
      
      return [{
        content: response.data.extract,
        metadata: {
          source: 'Wikipedia',
          destination: destination.toLowerCase(),
          type: 'overview',
          title: response.data.title,
          url: response.data.content_urls?.desktop?.page
        }
      }];
    } catch (error) {
      console.error(`Failed to scrape Wikipedia for ${destination}:`, error);
      return [];
    }
  }

  // Scrape travel blogs and guides
  async scrapeTravelBlogs(destination) {
    // In a real implementation, you would scrape actual travel blogs
    // For now, return sample content
    return this.getSampleBlogContent(destination);
  }

  // Collect POI data from various sources
  async collectPOIData(destination) {
    // This would integrate with Google Places, Foursquare, etc.
    return this.getSamplePOIContent(destination);
  }

  // Sample travel content for development
  getSampleTravelContent() {
    return [
      {
        content: `Bali is renowned for its forested volcanic mountains, iconic rice paddies, beaches and coral reefs. The island is home to religious sites such as cliffside Uluwatu Temple. To the south, the beachside city of Kuta has lively bars, while Seminyak, Sanur and Nusa Dua are popular resort towns. The island is also known for its yoga and meditation retreats.`,
        metadata: {
          source: 'Travel Guide',
          destination: 'bali',
          type: 'overview',
          title: 'Bali Travel Guide',
          category: 'destination-overview'
        }
      },
      {
        content: `Tokyo offers a seemingly unlimited choice of shopping, entertainment, culture and dining to its visitors. The city's history can be appreciated in districts such as Asakusa and in many excellent museums, historic temples and gardens. Contrary to common perception, Tokyo also offers a number of attractive green spaces in the city center and within relatively short train rides at its outskirts.`,
        metadata: {
          source: 'Travel Guide',
          destination: 'tokyo',
          type: 'overview',
          title: 'Tokyo Travel Guide',
          category: 'destination-overview'
        }
      },
      {
        content: `Santorini is famous for its dramatic views, stunning sunsets from Oia, the strange white aubergine (eggplant), the town of Thira, and its very own active volcano. There are naturally many other things to see and do in Santorini and we list the best of them below.`,
        metadata: {
          source: 'Travel Guide',
          destination: 'santorini',
          type: 'overview',
          title: 'Santorini Travel Guide',
          category: 'destination-overview'
        }
      }
    ];
  }

  getSampleBlogContent(destination) {
    const blogPosts = {
      bali: [
        {
          content: `Best time to visit Bali is during the dry season from April to October. The weather is sunny and perfect for beach activities. Avoid the rainy season from November to March unless you don't mind occasional downpours. Peak season is July-August and December-January when prices are highest.`,
          metadata: {
            source: 'Travel Blog',
            destination: destination.toLowerCase(),
            type: 'tips',
            title: 'When to Visit Bali',
            category: 'travel-tips'
          }
        }
      ],
      tokyo: [
        {
          content: `Tokyo's public transportation system is incredibly efficient. Get a JR Pass for unlimited travel on JR trains. The subway system covers the entire city. Download Google Translate app with camera feature for reading signs. Most stations have English signage.`,
          metadata: {
            source: 'Travel Blog',
            destination: destination.toLowerCase(),
            type: 'tips',
            title: 'Getting Around Tokyo',
            category: 'transportation'
          }
        }
      ]
    };

    return blogPosts[destination.toLowerCase()] || [];
  }

  getSamplePOIContent(destination) {
    const pois = {
      bali: [
        {
          content: `Uluwatu Temple is one of Bali's most important sea temples. Perched on a cliff 70 meters above the waves, it offers spectacular sunset views. The temple is home to hundreds of monkeys, so secure your belongings. Traditional Kecak fire dance performances are held here every evening at 6 PM.`,
          metadata: {
            source: 'POI Database',
            destination: destination.toLowerCase(),
            type: 'attraction',
            title: 'Uluwatu Temple',
            category: 'temple',
            rating: 4.5
          }
        }
      ],
      tokyo: [
        {
          content: `Senso-ji Temple in Asakusa is Tokyo's oldest temple, founded in 628 AD. The approach to the temple, Nakamise-dori, is lined with traditional shops selling souvenirs and snacks. The temple is particularly beautiful when illuminated at night. Free admission, open 24 hours.`,
          metadata: {
            source: 'POI Database',
            destination: destination.toLowerCase(),
            type: 'attraction',
            title: 'Senso-ji Temple',
            category: 'temple',
            rating: 4.3
          }
        }
      ]
    };

    return pois[destination.toLowerCase()] || [];
  }

  // Schedule regular content updates
  scheduleContentUpdates() {
    // This would run periodically to update travel content
    setInterval(async () => {
      console.log('Running scheduled content update...');
      const popularDestinations = ['bali', 'tokyo', 'santorini', 'paris', 'new york'];
      await this.ingestTravelContent(popularDestinations);
    }, 24 * 60 * 60 * 1000); // Daily updates
  }
}

export const contentIngestionService = new ContentIngestionService();