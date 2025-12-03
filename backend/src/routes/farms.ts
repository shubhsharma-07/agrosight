import { Router } from 'express';
import { prisma } from '../config/database';
import { authenticate, AuthRequest } from '../middleware/auth';
import { CustomError } from '../middleware/errorHandler';
import { logger } from '../utils/logger';

const router = Router();

/**
 * @route   GET /api/farms
 * @desc    Get all farms for the authenticated user
 * @access  Private
 */
router.get('/', authenticate, async (req: AuthRequest, res) => {
  try {
    const farms = await prisma.farm.findMany({
      where: {
        userId: req.user!.id
      },
      include: {
        fields: {
          select: {
            id: true,
            name: true,
            health: true,
            area: true,
            lastScan: true
          }
        },
        _count: {
          select: {
            fields: true,
            alerts: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    res.json({
      success: true,
      data: farms
    });
  } catch (error) {
    logger.error('Error fetching farms:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch farms'
    });
  }
});

/**
 * @route   GET /api/farms/:id
 * @desc    Get a specific farm by ID
 * @access  Private
 */
router.get('/:id', authenticate, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    const farm = await prisma.farm.findFirst({
      where: {
        id,
        userId: req.user!.id
      },
      include: {
        fields: {
          include: {
            satelliteData: {
              orderBy: {
                timestamp: 'desc'
              },
              take: 1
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
        }
      }
    });

    if (!farm) {
      throw new CustomError('Farm not found', 404);
    }

    res.json({
      success: true,
      data: farm
    });
  } catch (error) {
    logger.error('Error fetching farm:', error);
    if (error instanceof CustomError) {
      res.status(error.statusCode).json({
        success: false,
        error: error.message
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Failed to fetch farm'
      });
    }
  }
});

/**
 * @route   POST /api/farms
 * @desc    Create a new farm
 * @access  Private
 */
router.post('/', authenticate, async (req: AuthRequest, res) => {
  try {
    const { name, location, area, cropType } = req.body;

    // Validate required fields
    if (!name || !location || !area || !cropType) {
      throw new CustomError('Missing required fields', 400);
    }

    const farm = await prisma.farm.create({
      data: {
        name,
        location,
        area: parseFloat(area),
        cropType,
        userId: req.user!.id
      }
    });

    res.status(201).json({
      success: true,
      data: farm
    });
  } catch (error) {
    logger.error('Error creating farm:', error);
    if (error instanceof CustomError) {
      res.status(error.statusCode).json({
        success: false,
        error: error.message
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Failed to create farm'
      });
    }
  }
});

/**
 * @route   PUT /api/farms/:id
 * @desc    Update a farm
 * @access  Private
 */
router.put('/:id', authenticate, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const { name, location, area, cropType } = req.body;

    // Verify farm belongs to user
    const existingFarm = await prisma.farm.findFirst({
      where: {
        id,
        userId: req.user!.id
      }
    });

    if (!existingFarm) {
      throw new CustomError('Farm not found or access denied', 404);
    }

    const farm = await prisma.farm.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(location && { location }),
        ...(area && { area: parseFloat(area) }),
        ...(cropType && { cropType })
      }
    });

    res.json({
      success: true,
      data: farm
    });
  } catch (error) {
    logger.error('Error updating farm:', error);
    if (error instanceof CustomError) {
      res.status(error.statusCode).json({
        success: false,
        error: error.message
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Failed to update farm'
      });
    }
  }
});

/**
 * @route   DELETE /api/farms/:id
 * @desc    Delete a farm
 * @access  Private
 */
router.delete('/:id', authenticate, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    // Verify farm belongs to user
    const farm = await prisma.farm.findFirst({
      where: {
        id,
        userId: req.user!.id
      }
    });

    if (!farm) {
      throw new CustomError('Farm not found or access denied', 404);
    }

    await prisma.farm.delete({
      where: { id }
    });

    res.json({
      success: true,
      message: 'Farm deleted successfully'
    });
  } catch (error) {
    logger.error('Error deleting farm:', error);
    if (error instanceof CustomError) {
      res.status(error.statusCode).json({
        success: false,
        error: error.message
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Failed to delete farm'
      });
    }
  }
});

/**
 * @route   GET /api/farms/:id/summary
 * @desc    Get farm summary with statistics
 * @access  Private
 */
router.get('/:id/summary', authenticate, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    // Verify farm belongs to user
    const farm = await prisma.farm.findFirst({
      where: {
        id,
        userId: req.user!.id
      },
      include: {
        fields: {
          include: {
            satelliteData: {
              orderBy: {
                timestamp: 'desc'
              },
              take: 1
            }
          }
        }
      }
    });

    if (!farm) {
      throw new CustomError('Farm not found or access denied', 404);
    }

    // Calculate statistics
    const totalArea = farm.fields.reduce((sum, field) => sum + field.area, 0);
    const healthyFields = farm.fields.filter(field => field.health === 'HEALTHY').length;
    const warningFields = farm.fields.filter(field => field.health === 'WARNING').length;
    const criticalFields = farm.fields.filter(field => field.health === 'CRITICAL').length;
    
    const avgNDVI = farm.fields
      .filter(field => field.satelliteData.length > 0)
      .reduce((sum, field) => sum + (field.satelliteData[0]?.ndvi || 0), 0) / 
      Math.max(farm.fields.filter(field => field.satelliteData.length > 0).length, 1);

    const summary = {
      farm,
      statistics: {
        totalFields: farm.fields.length,
        totalArea,
        healthyFields,
        warningFields,
        criticalFields,
        averageNDVI: avgNDVI,
        healthPercentage: {
          healthy: farm.fields.length > 0 ? (healthyFields / farm.fields.length) * 100 : 0,
          warning: farm.fields.length > 0 ? (warningFields / farm.fields.length) * 100 : 0,
          critical: farm.fields.length > 0 ? (criticalFields / farm.fields.length) * 100 : 0
        }
      }
    };

    res.json({
      success: true,
      data: summary
    });
  } catch (error) {
    logger.error('Error fetching farm summary:', error);
    if (error instanceof CustomError) {
      res.status(error.statusCode).json({
        success: false,
        error: error.message
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Failed to fetch farm summary'
      });
    }
  }
});

export default router; 