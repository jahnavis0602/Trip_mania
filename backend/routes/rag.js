import express from 'express';
import { body, validationResult } from 'express-validator';
import { ragService } from '../services/ragService.js';

const router = express.Router();

// Retrieve context for a destination
router.post('/context', [
  body('query').notEmpty().trim(),
  body('filters').optional().isObject()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { query, filters = {} } = req.body;
    
    const context = await ragService.retrieveContext(query, filters);
    
    res.json({
      success: true,
      context
    });

  } catch (error) {
    console.error('RAG context retrieval error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve context'
    });
  }
});

// Ingest travel content
router.post('/ingest', [
  body('documents').isArray(),
  body('documents.*.content').notEmpty(),
  body('documents.*.metadata').optional().isObject()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { documents } = req.body;
    
    await ragService.ingestTravelContent(documents);
    
    res.json({
      success: true,
      message: `Ingested ${documents.length} documents`
    });

  } catch (error) {
    console.error('RAG content ingestion error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to ingest content'
    });
  }
});

export default router;