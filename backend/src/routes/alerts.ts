import { Router } from 'express';
import { prisma } from '../config/database';
import { authenticate, AuthRequest } from '../middleware/auth';
import { CustomError } from '../middleware/errorHandler';
import { logger } from '../utils/logger';

const router = Router();

/**
 * @route   GET /api/alerts
 * @desc    Get all alerts for the authenticated user
 * @access  Private
 */
router.get('/', authenticate, async (req: AuthRequest, res) => {
  try {
    const { page = 1, limit = 20, isRead } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const where: any = {
      OR: [
        { userId: req.user!.id },
        {
          farm: {
            userId: req.user!.id
          }
        }
      ]
    };

    if (isRead !== undefined) {
      where.isRead = isRead === 'true';
    }

    const [alerts, total] = await Promise.all([
      prisma.alert.findMany({
        where,
        include: {
          field: {
            select: {
              name: true
            }
          },
          farm: {
            select: {
              name: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        },
        skip,
        take: parseInt(limit as string)
      }),
      prisma.alert.count({ where })
    ]);

    res.json({
      success: true,
      data: alerts,
      pagination: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        total,
        pages: Math.ceil(total / parseInt(limit as string))
      }
    });
  } catch (error) {
    logger.error('Error fetching alerts:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch alerts'
    });
  }
});

/**
 * @route   GET /api/alerts/unread
 * @desc    Get unread alerts count
 * @access  Private
 */
router.get('/unread', authenticate, async (req: AuthRequest, res) => {
  try {
    const count = await prisma.alert.count({
      where: {
        isRead: false,
        OR: [
          { userId: req.user!.id },
          {
            farm: {
              userId: req.user!.id
            }
          }
        ]
      }
    });

    res.json({
      success: true,
      data: { count }
    });
  } catch (error) {
    logger.error('Error fetching unread count:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch unread count'
    });
  }
});

/**
 * @route   PUT /api/alerts/:id/read
 * @desc    Mark alert as read
 * @access  Private
 */
router.put('/:id/read', authenticate, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    const alert = await prisma.alert.findFirst({
      where: {
        id,
        OR: [
          { userId: req.user!.id },
          {
            farm: {
              userId: req.user!.id
            }
          }
        ]
      }
    });

    if (!alert) {
      throw new CustomError('Alert not found or access denied', 404);
    }

    await prisma.alert.update({
      where: { id },
      data: { isRead: true }
    });

    res.json({
      success: true,
      message: 'Alert marked as read'
    });
  } catch (error) {
    logger.error('Error marking alert as read:', error);
    if (error instanceof CustomError) {
      res.status(error.statusCode).json({
        success: false,
        error: error.message
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Failed to mark alert as read'
      });
    }
  }
});

/**
 * @route   PUT /api/alerts/read-all
 * @desc    Mark all alerts as read
 * @access  Private
 */
router.put('/read-all', authenticate, async (req: AuthRequest, res) => {
  try {
    await prisma.alert.updateMany({
      where: {
        isRead: false,
        OR: [
          { userId: req.user!.id },
          {
            farm: {
              userId: req.user!.id
            }
          }
        ]
      },
      data: { isRead: true }
    });

    res.json({
      success: true,
      message: 'All alerts marked as read'
    });
  } catch (error) {
    logger.error('Error marking all alerts as read:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to mark alerts as read'
    });
  }
});

/**
 * @route   DELETE /api/alerts/:id
 * @desc    Delete an alert
 * @access  Private
 */
router.delete('/:id', authenticate, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    const alert = await prisma.alert.findFirst({
      where: {
        id,
        OR: [
          { userId: req.user!.id },
          {
            farm: {
              userId: req.user!.id
            }
          }
        ]
      }
    });

    if (!alert) {
      throw new CustomError('Alert not found or access denied', 404);
    }

    await prisma.alert.delete({
      where: { id }
    });

    res.json({
      success: true,
      message: 'Alert deleted successfully'
    });
  } catch (error) {
    logger.error('Error deleting alert:', error);
    if (error instanceof CustomError) {
      res.status(error.statusCode).json({
        success: false,
        error: error.message
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Failed to delete alert'
      });
    }
  }
});

export default router; 