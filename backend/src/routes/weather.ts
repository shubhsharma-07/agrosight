import { Router } from 'express';
import axios from 'axios';
import { prisma } from '../config/database';
import { cache } from '../config/redis';
import { logger } from '../utils/logger';
import { CustomError } from '../middleware/errorHandler';

const router = Router();

/**
 * @route   GET /api/weather/current
 * @desc    Get current weather for a location
 * @access  Public
 */
router.get('/current', async (req, res) => {
  try {
    const { lat, lng } = req.query;

    if (!lat || !lng) {
      throw new CustomError('Latitude and longitude are required', 400);
    }

    const cacheKey = `weather:current:${lat}:${lng}`;
    
    // Check cache first
    const cached = await cache.get(cacheKey);
    if (cached) {
      return res.json({
        success: true,
        data: cached
      });
    }

    const apiKey = process.env.WEATHER_API_KEY;
    if (!apiKey) {
      throw new CustomError('Weather API key not configured', 500);
    }

    const response = await axios.get(`${process.env.WEATHER_API_URL}/weather`, {
      params: {
        lat,
        lon: lng,
        appid: apiKey,
        units: 'metric'
      }
    });

    const weatherData = {
      temperature: response.data.main.temp,
      humidity: response.data.main.humidity,
      pressure: response.data.main.pressure,
      windSpeed: response.data.wind.speed,
      windDirection: response.data.wind.deg,
      description: response.data.weather[0].description,
      icon: response.data.weather[0].icon,
      timestamp: new Date().toISOString()
    };

    // Cache for 30 minutes
    await cache.set(cacheKey, weatherData, 1800);

    return res.json({
      success: true,
      data: weatherData
    });
  } catch (error) {
    logger.error('Error fetching weather data:', error);
    if (error instanceof CustomError) {
      return res.status(error.statusCode).json({
        success: false,
        error: error.message
      });
    } else {
      return res.status(500).json({
        success: false,
        error: 'Failed to fetch weather data'
      });
    }
  }
});

/**
 * @route   GET /api/weather/forecast
 * @desc    Get weather forecast for a location
 * @access  Public
 */
router.get('/forecast', async (req, res) => {
  try {
    const { lat, lng, days = 5 } = req.query;

    if (!lat || !lng) {
      throw new CustomError('Latitude and longitude are required', 400);
    }

    const cacheKey = `weather:forecast:${lat}:${lng}:${days}`;
    
    // Check cache first
    const cached = await cache.get(cacheKey);
    if (cached) {
      return res.json({
        success: true,
        data: cached
      });
    }

    const apiKey = process.env.WEATHER_API_KEY;
    if (!apiKey) {
      throw new CustomError('Weather API key not configured', 500);
    }

    const response = await axios.get(`${process.env.WEATHER_API_URL}/forecast`, {
      params: {
        lat,
        lon: lng,
        appid: apiKey,
        units: 'metric',
        cnt: parseInt(days as string) * 8 // 8 forecasts per day
      }
    });

    const forecast = response.data.list.map((item: any) => ({
      timestamp: new Date(item.dt * 1000).toISOString(),
      temperature: item.main.temp,
      humidity: item.main.humidity,
      pressure: item.main.pressure,
      windSpeed: item.wind.speed,
      windDirection: item.wind.deg,
      description: item.weather[0].description,
      icon: item.weather[0].icon,
      precipitation: item.pop * 100 // Probability of precipitation
    }));

    // Cache for 1 hour
    await cache.set(cacheKey, forecast, 3600);

    return res.json({
      success: true,
      data: forecast
    });
  } catch (error) {
    logger.error('Error fetching weather forecast:', error);
    if (error instanceof CustomError) {
      return res.status(error.statusCode).json({
        success: false,
        error: error.message
      });
    } else {
      return res.status(500).json({
        success: false,
        error: 'Failed to fetch weather forecast'
      });
    }
  }
});

export default router; 