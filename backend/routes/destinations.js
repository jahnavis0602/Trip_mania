const express = require('express');
const router = express.Router();
const googlePlacesService = require('../services/googlePlacesService');

// Search destinations
router.get('/search', async (req, res) => {
  try {
    const { query, limit = 6 } = req.query;
    
    if (!query) {
      return res.status(400).json({ error: 'Query parameter is required' });
    }

    const destinations = await googlePlacesService.searchDestinations(query);
    
    res.json({
      success: true,
      data: destinations.slice(0, limit),
      total: destinations.length
    });
  } catch (error) {
    console.error('Destination search error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to search destinations',
      message: error.message
    });
  }
});

// Get destination details
router.get('/:id/details', async (req, res) => {
  try {
    const { id } = req.params;
    const details = await googlePlacesService.getPlaceDetails(id);
    
    res.json({
      success: true,
      data: details
    });
  } catch (error) {
    console.error('Destination details error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get destination details',
      message: error.message
    });
  }
});

// Get nearby POIs
router.get('/:id/pois', async (req, res) => {
  try {
    const { coordinates, radius = 5000, type = 'tourist_attraction' } = req.query;
    
    if (!coordinates) {
      return res.status(400).json({ error: 'Coordinates are required' });
    }

    const coordsArray = coordinates.split(',').map(Number);
    const pois = await googlePlacesService.searchNearbyPOIs(coordsArray, type, radius);
    
    res.json({
      success: true,
      data: pois
    });
  } catch (error) {
    console.error('POIs search error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to search nearby POIs',
      message: error.message
    });
  }
});

module.exports = router;