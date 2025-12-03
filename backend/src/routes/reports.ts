import { Router } from 'express';
import { prisma } from '../config/database';
import { authenticate, AuthRequest } from '../middleware/auth';
import { CustomError } from '../middleware/errorHandler';
import { logger } from '../utils/logger';

const router = Router();

/**
 * @route   GET /api/reports
 * @desc    Get all reports for the authenticated user
 * @access  Private
 */
router.get('/', authenticate, async (req: AuthRequest, res) => {
  try {
    const { page = 1, limit = 20, type } = req.query;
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

    if (type) {
      where.type = type;
    }

    const [reports, total] = await Promise.all([
      prisma.report.findMany({
        where,
        include: {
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
      prisma.report.count({ where })
    ]);

    res.json({
      success: true,
      data: reports,
      pagination: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        total,
        pages: Math.ceil(total / parseInt(limit as string))
      }
    });
  } catch (error) {
    logger.error('Error fetching reports:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch reports'
    });
  }
});

/**
 * @route   POST /api/reports/generate
 * @desc    Generate a new report
 * @access  Private
 */
router.post('/generate', authenticate, async (req: AuthRequest, res) => {
  try {
    const { farmId, type, startDate, endDate, title } = req.body;

    if (!farmId || !type || !startDate || !endDate) {
      throw new CustomError('Missing required fields', 400);
    }

    // Verify farm belongs to user
    const farm = await prisma.farm.findFirst({
      where: {
        id: farmId,
        userId: req.user!.id
      },
      include: {
        fields: {
          include: {
            satelliteData: {
              where: {
                timestamp: {
                  gte: new Date(startDate),
                  lte: new Date(endDate)
                }
              },
              orderBy: {
                timestamp: 'asc'
              }
            }
          }
        }
      }
    });

    if (!farm) {
      throw new CustomError('Farm not found or access denied', 404);
    }

    // Generate report content based on type
    let content: any = {};

    switch (type) {
      case 'weekly':
        content = await generateWeeklyReport(farm, startDate, endDate);
        break;
      case 'monthly':
        content = await generateMonthlyReport(farm, startDate, endDate);
        break;
      case 'custom':
        content = await generateCustomReport(farm, startDate, endDate);
        break;
      default:
        throw new CustomError('Invalid report type', 400);
    }

    const report = await prisma.report.create({
      data: {
        farmId,
        userId: req.user!.id,
        title: title || `${type.charAt(0).toUpperCase() + type.slice(1)} Report - ${farm.name}`,
        content,
        type,
        startDate: new Date(startDate),
        endDate: new Date(endDate)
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
      data: report
    });
  } catch (error) {
    logger.error('Error generating report:', error);
    if (error instanceof CustomError) {
      res.status(error.statusCode).json({
        success: false,
        error: error.message
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Failed to generate report'
      });
    }
  }
});

/**
 * @route   GET /api/reports/:id
 * @desc    Get a specific report by ID
 * @access  Private
 */
router.get('/:id', authenticate, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    const report = await prisma.report.findFirst({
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
      },
      include: {
        farm: {
          select: {
            name: true
          }
        }
      }
    });

    if (!report) {
      throw new CustomError('Report not found or access denied', 404);
    }

    res.json({
      success: true,
      data: report
    });
  } catch (error) {
    logger.error('Error fetching report:', error);
    if (error instanceof CustomError) {
      res.status(error.statusCode).json({
        success: false,
        error: error.message
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Failed to fetch report'
      });
    }
  }
});

/**
 * @route   DELETE /api/reports/:id
 * @desc    Delete a report
 * @access  Private
 */
router.delete('/:id', authenticate, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    const report = await prisma.report.findFirst({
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

    if (!report) {
      throw new CustomError('Report not found or access denied', 404);
    }

    await prisma.report.delete({
      where: { id }
    });

    res.json({
      success: true,
      message: 'Report deleted successfully'
    });
  } catch (error) {
    logger.error('Error deleting report:', error);
    if (error instanceof CustomError) {
      res.status(error.statusCode).json({
        success: false,
        error: error.message
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Failed to delete report'
      });
    }
  }
});

// Helper functions for generating reports
async function generateWeeklyReport(farm: any, startDate: string, endDate: string) {
  const totalFields = farm.fields.length;
  const healthyFields = farm.fields.filter((field: any) => field.health === 'HEALTHY').length;
  const warningFields = farm.fields.filter((field: any) => field.health === 'WARNING').length;
  const criticalFields = farm.fields.filter((field: any) => field.health === 'CRITICAL').length;

  const avgNDVI = farm.fields
    .filter((field: any) => field.satelliteData.length > 0)
    .reduce((sum: number, field: any) => {
      const fieldAvg = field.satelliteData.reduce((acc: number, data: any) => acc + data.ndvi, 0) / field.satelliteData.length;
      return sum + fieldAvg;
    }, 0) / Math.max(farm.fields.filter((field: any) => field.satelliteData.length > 0).length, 1);

  return {
    summary: {
      totalFields,
      healthyFields,
      warningFields,
      criticalFields,
      averageNDVI: avgNDVI,
      healthPercentage: {
        healthy: totalFields > 0 ? (healthyFields / totalFields) * 100 : 0,
        warning: totalFields > 0 ? (warningFields / totalFields) * 100 : 0,
        critical: totalFields > 0 ? (criticalFields / totalFields) * 100 : 0
      }
    },
    fieldDetails: farm.fields.map((field: any) => ({
      name: field.name,
      health: field.health,
      area: field.area,
      averageNDVI: field.satelliteData.length > 0 ? 
        field.satelliteData.reduce((sum: number, data: any) => sum + data.ndvi, 0) / field.satelliteData.length : 0,
      dataPoints: field.satelliteData.length
    })),
    recommendations: generateRecommendations(healthyFields, warningFields, criticalFields, avgNDVI)
  };
}

async function generateMonthlyReport(farm: any, startDate: string, endDate: string) {
  // Similar to weekly but with more detailed analysis
  const weeklyReport = await generateWeeklyReport(farm, startDate, endDate);
  
  return {
    ...weeklyReport,
    trends: {
      ndviTrend: 'stable', // Would calculate actual trend
      healthTrend: 'improving', // Would calculate actual trend
      recommendations: weeklyReport.recommendations
    }
  };
}

async function generateCustomReport(farm: any, startDate: string, endDate: string) {
  // Custom report with all available data
  const weeklyReport = await generateWeeklyReport(farm, startDate, endDate);
  
  return {
    ...weeklyReport,
    detailedAnalysis: {
      fieldPerformance: farm.fields.map((field: any) => ({
        name: field.name,
        performance: calculateFieldPerformance(field),
        trends: analyzeFieldTrends(field.satelliteData)
      })),
      overallAssessment: assessOverallFarmHealth(farm)
    }
  };
}

function generateRecommendations(healthy: number, warning: number, critical: number, avgNDVI: number): string[] {
  const recommendations = [];
  
  if (critical > 0) {
    recommendations.push('Immediate attention needed for critical fields');
    recommendations.push('Consider soil testing for affected areas');
  }
  
  if (warning > 0) {
    recommendations.push('Monitor warning fields closely');
    recommendations.push('Review irrigation schedules');
  }
  
  if (avgNDVI < 0.5) {
    recommendations.push('Overall vegetation health is below optimal levels');
    recommendations.push('Consider fertilization program review');
  }
  
  if (recommendations.length === 0) {
    recommendations.push('Continue current management practices');
    recommendations.push('Maintain regular monitoring schedule');
  }
  
  return recommendations;
}

function calculateFieldPerformance(field: any): string {
  if (field.health === 'HEALTHY') return 'excellent';
  if (field.health === 'WARNING') return 'good';
  return 'needs_attention';
}

function analyzeFieldTrends(satelliteData: any[]): string {
  if (satelliteData.length < 2) return 'insufficient_data';
  
  const recent = satelliteData.slice(0, 3).reduce((sum, data) => sum + data.ndvi, 0) / 3;
  const older = satelliteData.slice(-3).reduce((sum, data) => sum + data.ndvi, 0) / 3;
  
  if (recent > older + 0.05) return 'improving';
  if (recent < older - 0.05) return 'declining';
  return 'stable';
}

function assessOverallFarmHealth(farm: any): string {
  const healthyPercentage = farm.fields.filter((f: any) => f.health === 'HEALTHY').length / farm.fields.length;
  
  if (healthyPercentage >= 0.8) return 'excellent';
  if (healthyPercentage >= 0.6) return 'good';
  if (healthyPercentage >= 0.4) return 'fair';
  return 'needs_improvement';
}

export default router; 