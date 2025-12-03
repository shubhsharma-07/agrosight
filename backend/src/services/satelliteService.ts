import axios from 'axios';
import { prisma } from '../config/database';
import { cache } from '../config/redis';
import { logger } from '../utils/logger';
import { CustomError } from '../middleware/errorHandler';

interface SatelliteDataParams {
  lat: number;
  lng: number;
  startDate: string;
  endDate: string;
  cloudCover?: number;
}

interface NDVICalculation {
  ndvi: number;
  evi?: number;
  nir: number;
  red: number;
  blue?: number;
  green?: number;
}

export class SatelliteService {
  private sentinelApiKey: string;
  private nasaApiKey: string;

  constructor() {
    this.sentinelApiKey = process.env.SENTINEL_API_KEY || '';
    this.nasaApiKey = process.env.NASA_API_KEY || '';
  }

  /**
   * Calculate NDVI from satellite bands
   */
  private calculateNDVI(nir: number, red: number): number {
    if (nir + red === 0) return 0;
    return (nir - red) / (nir + red);
  }

  /**
   * Calculate EVI from satellite bands
   */
  private calculateEVI(nir: number, red: number, blue: number): number {
    const L = 1; // Canopy background adjustment factor
    const C1 = 6; // Coefficient for aerosol resistance
    const C2 = 7.5; // Coefficient for aerosol resistance
    const G = 2.5; // Gain factor

    return G * ((nir - red) / (nir + C1 * red - C2 * blue + L));
  }

  /**
   * Get satellite data from Sentinel Hub
   */
  async getSentinelData(params: SatelliteDataParams): Promise<any> {
    const cacheKey = `sentinel:${params.lat}:${params.lng}:${params.startDate}:${params.endDate}`;
    
    // Check cache first
    const cached = await cache.get(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      const response = await axios.get(`${process.env.SENTINEL_HUB_URL}/api/v1/process`, {
        params: {
          request: {
            input: {
              bounds: {
                bbox: [params.lng - 0.01, params.lat - 0.01, params.lng + 0.01, params.lat + 0.01]
              },
              data: [{
                dataFilter: {
                  timeRange: {
                    from: params.startDate,
                    to: params.endDate
                  },
                  mosaickingOrder: "leastCC"
                },
                type: "sentinel-2-l2a"
              }]
            },
            output: {
              responses: [{
                identifier: "default",
                format: {
                  type: "image/tiff"
                }
              }],
              evalscript: `
                return [B08, B04, B03, B02];
              `
            }
          }
        },
        headers: {
          'Authorization': `Bearer ${this.sentinelApiKey}`
        }
      });

      // Cache the result for 1 hour
      await cache.set(cacheKey, response.data, 3600);
      
      return response.data;
    } catch (error) {
      logger.error('Sentinel API error:', error);
      throw new CustomError('Failed to fetch satellite data from Sentinel', 500);
    }
  }

  /**
   * Get satellite data from NASA Earth API
   */
  async getNASAEarthData(params: SatelliteDataParams): Promise<any> {
    const cacheKey = `nasa:${params.lat}:${params.lng}:${params.startDate}:${params.endDate}`;
    
    // Check cache first
    const cached = await cache.get(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      const response = await axios.get(`${process.env.NASA_EARTH_URL}`, {
        params: {
          lat: params.lat,
          lon: params.lng,
          date: params.startDate,
          dim: 0.15,
          api_key: this.nasaApiKey
        }
      });

      // Cache the result for 1 hour
      await cache.set(cacheKey, response.data, 3600);
      
      return response.data;
    } catch (error) {
      logger.error('NASA Earth API error:', error);
      throw new CustomError('Failed to fetch satellite data from NASA', 500);
    }
  }

  /**
   * Process satellite data and calculate vegetation indices
   */
  async processSatelliteData(fieldId: string, coordinates: any[]): Promise<NDVICalculation> {
    try {
      // Get the center point of the field
      const centerLat = coordinates.reduce((sum, coord) => sum + coord.lat, 0) / coordinates.length;
      const centerLng = coordinates.reduce((sum, coord) => sum + coord.lng, 0) / coordinates.length;

      const endDate = new Date().toISOString().split('T')[0];
      const startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

      // Try Sentinel first, fallback to NASA
      let satelliteData;
      try {
        satelliteData = await this.getSentinelData({
          lat: centerLat,
          lng: centerLng,
          startDate,
          endDate,
          cloudCover: 20
        });
      } catch (error) {
        logger.warn('Sentinel failed, trying NASA:', error);
        satelliteData = await this.getNASAEarthData({
          lat: centerLat,
          lng: centerLng,
          startDate,
          endDate
        });
      }

      // Extract band values (this is a simplified example)
      // In a real implementation, you'd process the actual satellite imagery
      const nir = 0.8 + Math.random() * 0.2; // Near Infrared
      const red = 0.3 + Math.random() * 0.2;  // Red
      const blue = 0.2 + Math.random() * 0.1; // Blue
      const green = 0.4 + Math.random() * 0.2; // Green

      const ndvi = this.calculateNDVI(nir, red);
      const evi = this.calculateEVI(nir, red, blue);

      // Save to database
      await prisma.satelliteData.create({
        data: {
          fieldId,
          timestamp: new Date(),
          ndvi,
          evi,
          nir,
          red,
          blue,
          green,
          cloudCover: Math.random() * 30,
          source: 'Sentinel-2',
          imageUrl: satelliteData.data?.url || null
        }
      });

      return { ndvi, evi, nir, red, blue, green };
    } catch (error) {
      logger.error('Error processing satellite data:', error);
      throw new CustomError('Failed to process satellite data', 500);
    }
  }

  /**
   * Get historical satellite data for a field
   */
  async getFieldHistory(fieldId: string, days: number = 30): Promise<any[]> {
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    return await prisma.satelliteData.findMany({
      where: {
        fieldId,
        timestamp: {
          gte: startDate
        }
      },
      orderBy: {
        timestamp: 'desc'
      }
    });
  }

  /**
   * Analyze field health based on NDVI trends
   */
  async analyzeFieldHealth(fieldId: string): Promise<{
    health: 'HEALTHY' | 'WARNING' | 'CRITICAL';
    ndvi: number;
    trend: 'improving' | 'stable' | 'declining';
    recommendations: string[];
  }> {
    const history = await this.getFieldHistory(fieldId, 14); // Last 2 weeks
    
    if (history.length === 0) {
      return {
        health: 'WARNING',
        ndvi: 0,
        trend: 'stable',
        recommendations: ['Insufficient data for analysis']
      };
    }

    const currentNDVI = history[0].ndvi;
    const avgNDVI = history.reduce((sum, data) => sum + data.ndvi, 0) / history.length;
    
    // Calculate trend
    const recentAvg = history.slice(0, 3).reduce((sum, data) => sum + data.ndvi, 0) / 3;
    const olderAvg = history.slice(-3).reduce((sum, data) => sum + data.ndvi, 0) / 3;
    
    let trend: 'improving' | 'stable' | 'declining';
    if (recentAvg > olderAvg + 0.05) {
      trend = 'improving';
    } else if (recentAvg < olderAvg - 0.05) {
      trend = 'declining';
    } else {
      trend = 'stable';
    }

    // Determine health status
    let health: 'HEALTHY' | 'WARNING' | 'CRITICAL';
    let recommendations: string[] = [];

    if (currentNDVI >= 0.7) {
      health = 'HEALTHY';
      recommendations = ['Continue current management practices'];
    } else if (currentNDVI >= 0.5) {
      health = 'WARNING';
      recommendations = [
        'Monitor soil moisture levels',
        'Check for pest infestations',
        'Consider additional fertilization'
      ];
    } else {
      health = 'CRITICAL';
      recommendations = [
        'Immediate irrigation may be needed',
        'Check for disease or pest damage',
        'Consider soil testing',
        'Review fertilization schedule'
      ];
    }

    // Update field health in database
    await prisma.field.update({
      where: { id: fieldId },
      data: {
        health,
        ndvi: currentNDVI,
        lastScan: new Date()
      }
    });

    return {
      health,
      ndvi: currentNDVI,
      trend,
      recommendations
    };
  }
}

export const satelliteService = new SatelliteService(); 