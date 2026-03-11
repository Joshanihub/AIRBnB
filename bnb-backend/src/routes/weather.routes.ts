/**
 * Weather API Routes
 * Provides weather data for booking locations
 */

import { Router, Request, Response } from 'express';
import { getWeatherForLocation, getWeatherForRoom, getExtendedForecast } from '../services/weather.service.js';
import { optionalAuth } from '../middleware/optional-auth.middleware.js';

const router = Router();

/**
 * @route GET /api/v1/weather/location
 * @desc Get weather data for coordinates
 * @query latitude - Latitude coordinate
 * @query longitude - Longitude coordinate
 * @query locationName - Optional location name
 * @access Public
 */
router.get('/location', optionalAuth, async (req: Request, res: Response) => {
  try {
    const { latitude, longitude, locationName } = req.query;

    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: 'Latitude and longitude are required'
      });
    }

    const lat = parseFloat(latitude as string);
    const lng = parseFloat(longitude as string);

    if (isNaN(lat) || isNaN(lng)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid latitude or longitude values'
      });
    }

    // Validate coordinate ranges
    if (lat < -90 || lat > 90) {
      return res.status(400).json({
        success: false,
        message: 'Latitude must be between -90 and 90'
      });
    }

    if (lng < -180 || lng > 180) {
      return res.status(400).json({
        success: false,
        message: 'Longitude must be between -180 and 180'
      });
    }

    const weatherData = await getWeatherForLocation(lat, lng, locationName as string);

    return res.json({
      success: true,
      data: weatherData
    });
  } catch (error: any) {
    console.error('Weather location error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch weather data',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * @route GET /api/v1/weather/room/:roomId
 * @desc Get weather data for a specific room/property
 * @param roomId - Room ID
 * @access Public
 */
router.get('/room/:roomId', optionalAuth, async (req: Request, res: Response) => {
  try {
    const { roomId } = req.params;

    if (!roomId || isNaN(parseInt(roomId))) {
      return res.status(400).json({
        success: false,
        message: 'Valid room ID is required'
      });
    }

    const weatherData = await getWeatherForRoom(parseInt(roomId));

    if (!weatherData) {
      return res.status(404).json({
        success: false,
        message: 'Room not found or location data unavailable'
      });
    }

    return res.json({
      success: true,
      data: weatherData
    });
  } catch (error: any) {
    console.error('Weather room error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch weather data for room',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * @route GET /api/v1/weather/forecast/extended
 * @desc Get extended 30-day forecast for coordinates
 * @query latitude - Latitude coordinate
 * @query longitude - Longitude coordinate
 * @access Public
 */
router.get('/forecast/extended', optionalAuth, async (req: Request, res: Response) => {
  try {
    const { latitude, longitude } = req.query;

    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: 'Latitude and longitude are required'
      });
    }

    const lat = parseFloat(latitude as string);
    const lng = parseFloat(longitude as string);

    if (isNaN(lat) || isNaN(lng)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid latitude or longitude values'
      });
    }

    const forecast = await getExtendedForecast(lat, lng);

    return res.json({
      success: true,
      data: {
        forecast,
        generated_at: new Date().toISOString(),
        note: 'Extended forecast is based on historical averages and seasonal patterns'
      }
    });
  } catch (error: any) {
    console.error('Extended forecast error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to generate extended forecast',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * @route GET /api/v1/weather/health
 * @desc Health check for weather service
 * @access Public
 */
router.get('/health', (req: Request, res: Response) => {
  const hasApiKey = !!process.env.OPENWEATHER_API_KEY && 
                    process.env.OPENWEATHER_API_KEY !== 'your_openweather_api_key';
  
  return res.json({
    success: true,
    status: 'operational',
    mode: hasApiKey ? 'live' : 'mock',
    provider: 'OpenWeatherMap',
    message: hasApiKey 
      ? 'Weather service is running with live data' 
      : 'Weather service is running in mock mode. Add OPENWEATHER_API_KEY for live data.'
  });
});

export default router;