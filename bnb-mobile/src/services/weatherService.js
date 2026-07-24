/**
 * Weather Service for Mobile App
 * Fetches weather data for booking locations
 */

import { API_URL } from '../config/api';
import { Colors } from '../constants/colors';

const logWeatherMiss = (label, error) => {
  if (__DEV__) {
    console.warn(`${label}:`, error?.message || error);
  }
};

/**
 * Get weather data for a specific room/property
 */
export const getWeatherForRoom = async (roomId) => {
  try {
    const response = await fetch(`${API_URL}/weather/room/${roomId}`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch weather data');
    }
    
    const data = await response.json();
    return data.data;
  } catch (error) {
    logWeatherMiss('Weather unavailable', error);
    return null;
  }
};

/**
 * Get weather data for coordinates
 */
export const getWeatherForLocation = async (latitude, longitude, locationName) => {
  try {
    const params = new URLSearchParams({
      latitude: latitude.toString(),
      longitude: longitude.toString(),
      ...(locationName && { locationName })
    });
    
    const response = await fetch(`${API_URL}/weather/location?${params}`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch weather data');
    }
    
    const data = await response.json();
    return data.data;
  } catch (error) {
    logWeatherMiss('Weather unavailable', error);
    return null;
  }
};

/**
 * Get extended 30-day forecast
 */
export const getExtendedForecast = async (latitude, longitude) => {
  try {
    const params = new URLSearchParams({
      latitude: latitude.toString(),
      longitude: longitude.toString()
    });
    
    const response = await fetch(`${API_URL}/weather/forecast/extended?${params}`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch extended forecast');
    }
    
    const data = await response.json();
    return data.data;
  } catch (error) {
    logWeatherMiss('Extended forecast unavailable', error);
    return null;
  }
};

/**
 * Get weather icon name based on condition
 */
export const getWeatherIconName = (condition) => {
  const conditionLower = condition?.toLowerCase() || 'clear';
  
  switch (conditionLower) {
    case 'clear':
    case 'sunny':
      return 'sunny';
    case 'clouds':
    case 'cloudy':
    case 'overcast':
      return 'cloudy';
    case 'rain':
    case 'drizzle':
    case 'shower':
      return 'rainy';
    case 'thunderstorm':
    case 'storm':
      return 'thunderstorm';
    case 'snow':
    case 'blizzard':
      return 'snow';
    case 'mist':
    case 'fog':
    case 'haze':
      return 'fog';
    case 'partly cloudy':
    case 'partly sunny':
      return 'partly-cloudy';
    default:
      return 'sunny';
  }
};

/**
 * Get travel score color
 */
export const getScoreColor = (score) => {
  if (score >= 8) return Colors.success; // green
  if (score >= 6) return '#EAB308'; // yellow
  if (score >= 4) return Colors.brand; // orange
  return Colors.error; // red
};

/**
 * Get travel score text
 */
export const getScoreText = (score) => {
  if (score >= 8) return 'Excellent';
  if (score >= 6) return 'Good';
  if (score >= 4) return 'Fair';
  return 'Poor';
};

export default {
  getWeatherForRoom,
  getWeatherForLocation,
  getExtendedForecast,
  getWeatherIconName,
  getScoreColor,
  getScoreText
};
