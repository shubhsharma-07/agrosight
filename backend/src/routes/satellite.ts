import { Router } from 'express';
import { satelliteService } from '../services/satelliteService';
import { authenticate, AuthRequest } from '../middleware/auth';
import { CustomError } from '../middleware/errorHandler';
import { logger } from '../utils/logger';

const router = Router();

/**
 * @route   GET /api/satellite/field/:fieldId/data
 * @desc    Get satellite data for a specific field
 * @access  Private
 */
router.get('/field/:fieldId/data', authenticate, async (req: AuthRequest, res) => {
  try {
    const { fieldId } = req.params;
    const { days = 30 } = req.query;

    const history = await satelliteService.getFieldHistory(fieldId, parseInt(days as string));
    
    res.json({
      success: true,
      data: history
    });
  } catch (error) {
    logger.error('Error fetching satellite data:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch satellite data'
    });
  }
});

/**
 * @route   POST /api/satellite/field/:fieldId/analyze
 * @desc    Analyze field health using satellite data
 * @access  Private
 */
router.post('/field/:fieldId/analyze', authenticate, async (req: AuthRequest, res) => {
  try {
    const { fieldId } = req.params;
    
    const analysis = await satelliteService.analyzeFieldHealth(fieldId);
    
    res.json({
      success: true,
      data: analysis
    });
  } catch (error) {
    logger.error('Error analyzing field health:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to analyze field health'
    });
  }
});

/**
 * @route   POST /api/satellite/field/:fieldId/process
 * @desc    Process new satellite data for a field
 * @access  Private
 */
router.post('/field/:fieldId/process', authenticate, async (req: AuthRequest, res) => {
  try {
    const { fieldId } = req.params;
    const { coordinates } = req.body;

    if (!coordinates || !Array.isArray(coordinates)) {
      throw new CustomError('Coordinates array is required', 400);
    }

    const result = await satelliteService.processSatelliteData(fieldId, coordinates);
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    logger.error('Error processing satellite data:', error);
    if (error instanceof CustomError) {
      res.status(error.statusCode).json({
        success: false,
        error: error.message
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Failed to process satellite data'
      });
    }
  }
});

/**
 * @route   GET /api/satellite/coverage
 * @desc    Get satellite coverage information
 * @access  Public
 */
router.get('/coverage', async (req, res) => {
  try {
    const { lat, lng, date } = req.query;

    if (!lat || !lng) {
      throw new CustomError('Latitude and longitude are required', 400);
    }

    // This would typically check satellite coverage for the given location
    const coverage = {
      sentinel2: {
        available: true,
        lastUpdate: new Date().toISOString(),
        cloudCover: Math.random() * 30,
        resolution: '10m'
      },
      landsat8: {
        available: true,
        lastUpdate: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        cloudCover: Math.random() * 40,
        resolution: '30m'
      }
    };

    res.json({
      success: true,
      data: coverage
    });
  } catch (error) {
    logger.error('Error fetching coverage info:', error);
    if (error instanceof CustomError) {
      res.status(error.statusCode).json({
        success: false,
        error: error.message
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Failed to fetch coverage information'
      });
    }
  }
});

/**
 * @route   GET /api/satellite/indices
 * @desc    Get vegetation indices explanation
 * @access  Public
 */
router.get('/indices', async (req, res) => {
  const indices = {
    ndvi: {
      name: 'Normalized Difference Vegetation Index',
      description: 'Measures vegetation health and density',
      range: '0 to 1',
      interpretation: {
        '0.0-0.2': 'Bare soil, water, or stressed vegetation',
        '0.2-0.4': 'Sparse vegetation',
        '0.4-0.6': 'Moderate vegetation',
        '0.6-0.8': 'Dense, healthy vegetation',
        '0.8-1.0': 'Very dense, healthy vegetation'
      }
    },
    evi: {
      name: 'Enhanced Vegetation Index',
      description: 'Improved version of NDVI with better sensitivity to high biomass',
      range: '0 to 1',
      interpretation: {
        '0.0-0.2': 'Low vegetation cover',
        '0.2-0.4': 'Moderate vegetation cover',
        '0.4-0.6': 'High vegetation cover',
        '0.6-1.0': 'Very high vegetation cover'
      }
    }
  };

  res.json({
    success: true,
    data: indices
  });
});

export default router; 