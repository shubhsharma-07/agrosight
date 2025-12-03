import { Router } from 'express';
import { prisma } from '../config/database';
import { authenticate, AuthRequest } from '../middleware/auth';
import { CustomError } from '../middleware/errorHandler';
import { logger } from '../utils/logger';
import { satelliteService } from '../services/satelliteService';

const router = Router();

/**
 * @route   GET /api/fields
 * @desc    Get all fields for the authenticated user
 * @access  Private
 */
router.get('/', authenticate, async (req: AuthRequest, res) => {
  try {
    const fields = await prisma.field.findMany({
      where: {
        farm: {
          userId: req.user!.id
        }
      },
      include: {
        farm: {
          select: {
            name: true
          }
        },
        satelliteData: {
          orderBy: {
            timestamp: 'desc'
          },
          take: 1
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    res.json({
      success: true,
      data: fields
    });
  } catch (error) {
    logger.error('Error fetching fields:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch fields'
    });
  }
});

/**
 * @route   GET /api/fields/:id
 * @desc    Get a specific field by ID
 * @access  Private
 */
router.get('/:id', authenticate, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    const field = await prisma.field.findFirst({
      where: {
        id,
        farm: {
          userId: req.user!.id
        }
      },
      include: {
        farm: {
          select: {
            name: true,
            location: true
          }
        },
        satelliteData: {
          orderBy: {
            timestamp: 'desc'
          },
          take: 10
        },
        alerts: {
          where: {
            isRead: false
          },
          orderBy: {
            createdAt: 'desc'
          }
        }
      }
    });

    if (!field) {
      throw new CustomError('Field not found', 404);
    }

    res.json({
      success: true,
      data: field
    });
  } catch (error) {
    logger.error('Error fetching field:', error);
    if (error instanceof CustomError) {
      res.status(error.statusCode).json({
        success: false,
        error: error.message
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Failed to fetch field'
      });
    }
  }
});

/**
 * @route   POST /api/fields
 * @desc    Create a new field
 * @access  Private
 */
router.post('/', authenticate, async (req: AuthRequest, res) => {
  try {
    const { name, farmId, coordinates, area, cropType } = req.body;

    // Validate required fields
    if (!name || !farmId || !coordinates || !area || !cropType) {
      throw new CustomError('Missing required fields', 400);
    }

    // Verify farm belongs to user
    const farm = await prisma.farm.findFirst({
      where: {
        id: farmId,
        userId: req.user!.id
      }
    });

    if (!farm) {
      throw new CustomError('Farm not found or access denied', 404);
    }

    const field = await prisma.field.create({
      data: {
        name,
        farmId,
        coordinates,
        area: parseFloat(area),
        cropType,
        health: 'HEALTHY'
      },
      include: {
        farm: {
          select: {
            name: true
          }
        }
      }
    });

    res.status(201).json({
      success: true,
      data: field
    });
  } catch (error) {
    logger.error('Error creating field:', error);
    if (error instanceof CustomError) {
      res.status(error.statusCode).json({
        success: false,
        error: error.message
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Failed to create field'
      });
    }
  }
});

/**
 * @route   PUT /api/fields/:id
 * @desc    Update a field
 * @access  Private
 */
router.put('/:id', authenticate, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const { name, coordinates, area, cropType } = req.body;

    // Verify field belongs to user
    const existingField = await prisma.field.findFirst({
      where: {
        id,
        farm: {
          userId: req.user!.id
        }
      }
    });

    if (!existingField) {
      throw new CustomError('Field not found or access denied', 404);
    }

    const field = await prisma.field.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(coordinates && { coordinates }),
        ...(area && { area: parseFloat(area) }),
        ...(cropType && { cropType })
      },
      include: {
        farm: {
          select: {
            name: true
          }
        }
      }
    });

    res.json({
      success: true,
      data: field
    });
  } catch (error) {
    logger.error('Error updating field:', error);
    if (error instanceof CustomError) {
      res.status(error.statusCode).json({
        success: false,
        error: error.message
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Failed to update field'
      });
    }
  }
});

/**
 * @route   DELETE /api/fields/:id
 * @desc    Delete a field
 * @access  Private
 */
router.delete('/:id', authenticate, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    // Verify field belongs to user
    const field = await prisma.field.findFirst({
      where: {
        id,
        farm: {
          userId: req.user!.id
        }
      }
    });

    if (!field) {
      throw new CustomError('Field not found or access denied', 404);
    }

    await prisma.field.delete({
      where: { id }
    });

    res.json({
      success: true,
      message: 'Field deleted successfully'
    });
  } catch (error) {
    logger.error('Error deleting field:', error);
    if (error instanceof CustomError) {
      res.status(error.statusCode).json({
        success: false,
        error: error.message
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Failed to delete field'
      });
    }
  }
});

/**
 * @route   POST /api/fields/:id/analyze
 * @desc    Trigger field health analysis
 * @access  Private
 */
router.post('/:id/analyze', authenticate, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    // Verify field belongs to user
    const field = await prisma.field.findFirst({
      where: {
        id,
        farm: {
          userId: req.user!.id
        }
      }
    });

    if (!field) {
      throw new CustomError('Field not found or access denied', 404);
    }

    const analysis = await satelliteService.analyzeFieldHealth(id);

    res.json({
      success: true,
      data: analysis
    });
  } catch (error) {
    logger.error('Error analyzing field:', error);
    if (error instanceof CustomError) {
      res.status(error.statusCode).json({
        success: false,
        error: error.message
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Failed to analyze field'
      });
    }
  }
});

/**
 * @route   GET /api/fields/:id/history
 * @desc    Get field history and trends
 * @access  Private
 */
router.get('/:id/history', authenticate, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const { days = 30 } = req.query;

    // Verify field belongs to user
    const field = await prisma.field.findFirst({
      where: {
        id,
        farm: {
          userId: req.user!.id
        }
      }
    });

    if (!field) {
      throw new CustomError('Field not found or access denied', 404);
    }

    const history = await satelliteService.getFieldHistory(id, parseInt(days as string));

    // Calculate trends
    const ndviValues = history.map(h => h.ndvi);
    const avgNDVI = ndviValues.reduce((sum, val) => sum + val, 0) / ndviValues.length;
    const trend = ndviValues.length >= 2 ? 
      (ndviValues[0] > ndviValues[ndviValues.length - 1] ? 'declining' : 'improving') : 'stable';

    res.json({
      success: true,
      data: {
        history,
        trends: {
          averageNDVI: avgNDVI,
          trend,
          dataPoints: ndviValues.length
        }
      }
    });
  } catch (error) {
    logger.error('Error fetching field history:', error);
    if (error instanceof CustomError) {
      res.status(error.statusCode).json({
        success: false,
        error: error.message
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Failed to fetch field history'
      });
    }
  }
});

export default router; 