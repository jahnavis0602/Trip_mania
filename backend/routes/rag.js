import express from 'express';
import ragService from '../services/ragService.js';

const router = express.Router();

// Retrieve context for destination
router.post('/retrieve', async (req, res) => {
  try {
    const { destination, preferences, limit = 5 } = req.body;

    if (!destination) {
      return res.status(400).json({
        success: false,
        error: 'Destination is required'
      });
    }

    const context = await ragService.retrieveContext(destination, preferences, limit);

    res.json({
      success: true,
      data: context,
      metadata: {
        retrieved_at: new Date().toISOString(),
        destination: destination.name,
        chunks_found: context.chunks ? context.chunks.length : 0
      }
    });

  } catch (error) {
    console.error('RAG retrieval error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve context',
      message: error.message
    });
  }
});

// Global search across all destinations
router.get('/search', async (req, res) => {
  try {
    const { query, limit = 10 } = req.query;

    if (!query) {
      return res.status(400).json({
        success: false,
        error: 'Query parameter is required'
      });
    }

    const results = await ragService.globalSearch(query, parseInt(limit));

    res.json({
      success: true,
      data: results,
      metadata: {
        query,
        results_count: results.length,
        searched_at: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('RAG search error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to search content',
      message: error.message
    });
  }
});

// Ingest new content
router.post('/ingest', async (req, res) => {
  try {
    const { content, source, metadata = {} } = req.body;

    if (!content || !source) {
      return res.status(400).json({
        success: false,
        error: 'Content and source are required'
      });
    }

    const id = await ragService.ingestContent(content, source, metadata);

    res.json({
      success: true,
      data: { id },
      message: 'Content ingested successfully'
    });

  } catch (error) {
    console.error('Content ingestion error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to ingest content',
      message: error.message
    });
  }
});

export default router;
