/**
 * Weather Service - Provides weather data for booking locations
 * Integrates with OpenWeatherMap API for real-time and forecast data
 */

import axios from 'axios';
import { PrismaClient } from '@prisma/client';
import NodeCache from 'node-cache';

const prisma = new PrismaClient();

// Cache weather data for 30 minutes to reduce API calls
const weatherCache = new NodeCache({ stdTTL: 1800, checkperiod: 600 });

interface WeatherCondition {
  id: number;
  main: string;
  description: string;
  icon: string;
}

interface CurrentWeather {
  temp: number;
  feels_like: number;
  temp_min: number;
  temp_max: number;
  humidity: number;
  pressure: number;
  wind_speed: number;
  wind_direction: number;
  clouds: number;
  uvi: number;
  visibility: number;
  condition: WeatherCondition;
  sunrise: number;
  sunset: number;
}

interface DailyForecast {
  date: string;
  temp_min: number;
  temp_max: number;
  humidity: number;
  wind_speed: number;
  condition: WeatherCondition;
  precipitation_probability: number;
  uvi: number;
}

interface WeatherAlert {
  event: string;
  description: string;
  start: number;
  end: number;
  severity: 'minor' | 'moderate' | 'severe' | 'extreme';
}

interface WeatherData {
  location: {
    name: string;
    country: string;
    latitude: number;
    longitude: number;
  };
  current: CurrentWeather;
  forecast: DailyForecast[];
  alerts: WeatherAlert[];
  travel_recommendation: TravelRecommendation;
  last_updated: string;
}

interface TravelRecommendation {
  overall_score: number; // 1-10
  conditions: string[];
  packing_suggestions: string[];
  best_activities: string[];
  warnings: string[];
  climate_type: string;
}

// Climate zone determination
function determineClimateZone(latitude: number, longitude: number, temp: number): string {
  // Simplified climate classification
  if (Math.abs(latitude) < 10) {
    return 'Tropical';
  } else if (Math.abs(latitude) < 23.5) {
    return temp > 25 ? 'Tropical Savannah' : 'Subtropical';
  } else if (Math.abs(latitude) < 35) {
    return 'Subtropical';
  } else if (Math.abs(latitude) < 45) {
    return temp > 15 ? 'Mediterranean' : 'Temperate';
  } else if (Math.abs(latitude) < 60) {
    return 'Temperate';
  } else {
    return 'Subarctic';
  }
}

// Generate travel recommendations based on weather
function generateTravelRecommendation(
  current: CurrentWeather,
  forecast: DailyForecast[],
  latitude: number
): TravelRecommendation {
  const conditions: string[] = [];
  const packing_suggestions: string[] = [];
  const best_activities: string[] = [];
  const warnings: string[] = [];
  let overall_score = 7; // Start with a good score

  // Temperature-based recommendations
  if (current.temp > 30) {
    conditions.push('Hot weather expected');
    packing_suggestions.push('Light, breathable clothing', 'Sunscreen (SPF 50+)', 'Hat and sunglasses', 'Water bottle');
    best_activities.push('Beach activities', 'Swimming', 'Indoor attractions');
    warnings.push('Stay hydrated', 'Avoid prolonged sun exposure during peak hours');
    overall_score -= 1;
  } else if (current.temp > 25) {
    conditions.push('Warm and pleasant');
    packing_suggestions.push('Light clothing', 'Sunscreen', 'Sunglasses');
    best_activities.push('Outdoor sightseeing', 'Beach activities', 'Alfresco dining');
  } else if (current.temp > 15) {
    conditions.push('Mild and comfortable');
    packing_suggestions.push('Light layers', 'Light jacket for evenings');
    best_activities.push('Walking tours', 'Outdoor activities', 'Photography');
    overall_score += 1;
  } else if (current.temp > 5) {
    conditions.push('Cool weather');
    packing_suggestions.push('Warm layers', 'Jacket', 'Comfortable shoes');
    best_activities.push('Indoor attractions', 'Museums', 'Cozy cafes');
    overall_score -= 1;
  } else {
    conditions.push('Cold weather expected');
    packing_suggestions.push('Heavy coat', 'Thermal wear', 'Gloves and scarf', 'Waterproof boots');
    best_activities.push('Indoor attractions', 'Spa experiences', 'Fireplace dining');
    warnings.push('Dress warmly', 'Check for winter weather advisories');
    overall_score -= 2;
  }

  // Rain-based recommendations
  if (current.condition.main === 'Rain' || current.condition.main === 'Drizzle') {
    conditions.push('Rain expected');
    packing_suggestions.push('Umbrella', 'Waterproof jacket', 'Waterproof shoes');
    warnings.push('Check local weather updates');
    overall_score -= 1;
  }

  // Check forecast for precipitation
  const rainyDays = forecast.filter(d => d.precipitation_probability > 50).length;
  if (rainyDays > 3) {
    conditions.push(`Rain expected on ${rainyDays} days in the next week`);
    packing_suggestions.push('Umbrella', 'Rain gear');
  }

  // Humidity-based recommendations
  if (current.humidity > 80) {
    conditions.push('High humidity');
    packing_suggestions.push('Moisture-wicking clothing', 'Anti-frizz hair products');
    warnings.push('May feel warmer than actual temperature');
  } else if (current.humidity < 30) {
    conditions.push('Low humidity');
    packing_suggestions.push('Moisturizer', 'Lip balm', 'Extra water');
  }

  // UV-based recommendations
  if (current.uvi > 7) {
    conditions.push('Very high UV index');
    packing_suggestions.push('Sunscreen (SPF 50+)', 'Protective clothing', 'Hat');
    warnings.push('Risk of sunburn - seek shade during midday');
    overall_score -= 1;
  } else if (current.uvi > 5) {
    conditions.push('High UV index');
    packing_suggestions.push('Sunscreen (SPF 30+)', 'Sunglasses');
  }

  // Wind-based recommendations
  if (current.wind_speed > 10) {
    conditions.push('Windy conditions');
    packing_suggestions.push('Windbreaker', 'Secure hats');
    warnings.push('Secure loose items');
    overall_score -= 0.5;
  }

  // Visibility-based recommendations
  if (current.visibility < 5) {
    conditions.push('Reduced visibility');
    warnings.push('Allow extra travel time');
    overall_score -= 1;
  }

  // Climate type
  const climate_type = determineClimateZone(latitude, current.temp, current.temp);

  // Ensure score stays within bounds
  overall_score = Math.max(1, Math.min(10, Math.round(overall_score)));

  return {
    overall_score,
    conditions: [...new Set(conditions)],
    packing_suggestions: [...new Set(packing_suggestions)],
    best_activities: [...new Set(best_activities)],
    warnings: [...new Set(warnings)],
    climate_type
  };
}

/**
 * Get weather data for a location
 */
export async function getWeatherForLocation(
  latitude: number,
  longitude: number,
  locationName?: string
): Promise<WeatherData> {
  const cacheKey = `weather_${latitude}_${longitude}`;
  
  // Check cache first
  const cached = weatherCache.get<WeatherData>(cacheKey);
  if (cached) {
    return cached;
  }

  const apiKey = process.env.OPENWEATHER_API_KEY;
  
  // If no API key, return mock data for development
  if (!apiKey || apiKey === 'your_openweather_api_key') {
    console.log('No OpenWeather API key configured, returning mock weather data');
    return getMockWeatherData(latitude, longitude, locationName);
  }

  try {
    // Fetch current weather and forecast in parallel
    const [currentResponse, forecastResponse] = await Promise.all([
      axios.get(`https://api.openweathermap.org/data/2.5/weather`, {
        params: {
          lat: latitude,
          lon: longitude,
          appid: apiKey,
          units: 'metric'
        }
      }),
      axios.get(`https://api.openweathermap.org/data/2.5/forecast`, {
        params: {
          lat: latitude,
          lon: longitude,
          appid: apiKey,
          units: 'metric',
          cnt: 40 // 5 days of 3-hourly data
        }
      })
    ]);

    const currentData = currentResponse.data;
    const forecastData = forecastResponse.data;

    // Process current weather
    const current: CurrentWeather = {
      temp: Math.round(currentData.main.temp),
      feels_like: Math.round(currentData.main.feels_like),
      temp_min: Math.round(currentData.main.temp_min),
      temp_max: Math.round(currentData.main.temp_max),
      humidity: currentData.main.humidity,
      pressure: currentData.main.pressure,
      wind_speed: Math.round(currentData.wind.speed * 3.6), // Convert m/s to km/h
      wind_direction: currentData.wind.deg || 0,
      clouds: currentData.clouds.all,
      uvi: 0, // Not available in current weather endpoint
      visibility: Math.round((currentData.visibility || 10000) / 1000), // Convert to km
      condition: {
        id: currentData.weather[0].id,
        main: currentData.weather[0].main,
        description: currentData.weather[0].description,
        icon: currentData.weather[0].icon
      },
      sunrise: currentData.sys.sunrise,
      sunset: currentData.sys.sunset
    };

    // Try to get UV index from One Call API if available
    try {
      const uvResponse = await axios.get(`https://api.openweathermap.org/data/2.5/uvi`, {
        params: {
          lat: latitude,
          lon: longitude,
          appid: apiKey
        }
      });
      current.uvi = Math.round(uvResponse.data.value);
    } catch (e) {
      // UV API might not be available, estimate based on conditions
      current.uvi = estimateUVIndex(latitude, current.clouds);
    }

    // Process forecast data (group by day)
    const dailyForecasts: Map<string, DailyForecast> = new Map();
    
    forecastData.list.forEach((item: any) => {
      const date = item.dt_txt.split(' ')[0];
      
      if (!dailyForecasts.has(date)) {
        dailyForecasts.set(date, {
          date,
          temp_min: Math.round(item.main.temp_min),
          temp_max: Math.round(item.main.temp_max),
          humidity: item.main.humidity,
          wind_speed: Math.round(item.wind.speed * 3.6),
          condition: {
            id: item.weather[0].id,
            main: item.weather[0].main,
            description: item.weather[0].description,
            icon: item.weather[0].icon
          },
          precipitation_probability: Math.round((item.pop || 0) * 100),
          uvi: 0
        });
      } else {
        const existing = dailyForecasts.get(date)!;
        existing.temp_min = Math.min(existing.temp_min, Math.round(item.main.temp_min));
        existing.temp_max = Math.max(existing.temp_max, Math.round(item.main.temp_max));
        existing.precipitation_probability = Math.max(
          existing.precipitation_probability,
          Math.round((item.pop || 0) * 100)
        );
      }
    });

    const forecast = Array.from(dailyForecasts.values()).slice(0, 7);

    // Generate travel recommendations
    const travel_recommendation = generateTravelRecommendation(current, forecast, latitude);

    const weatherData: WeatherData = {
      location: {
        name: locationName || currentData.name || 'Unknown Location',
        country: currentData.sys.country || '',
        latitude,
        longitude
      },
      current,
      forecast,
      alerts: [], // Alerts require One Call API which is a paid feature
      travel_recommendation,
      last_updated: new Date().toISOString()
    };

    // Cache the result
    weatherCache.set(cacheKey, weatherData);

    return weatherData;
  } catch (error: any) {
    console.error('Error fetching weather data:', error.message);
    // Return mock data if API fails
    return getMockWeatherData(latitude, longitude, locationName);
  }
}

/**
 * Estimate UV index based on latitude and cloud cover
 */
function estimateUVIndex(latitude: number, cloudCover: number): number {
  // Simplified UV estimation
  const baseUV = Math.max(0, 11 - Math.abs(latitude - 23.5) / 5);
  const cloudFactor = 1 - (cloudCover / 200); // Clouds reduce UV by up to 50%
  return Math.round(Math.max(0, Math.min(11, baseUV * cloudFactor)));
}

/**
 * Get mock weather data for development/testing
 */
function getMockWeatherData(
  latitude: number,
  longitude: number,
  locationName?: string
): WeatherData {
  // Generate realistic mock data based on latitude
  const isTropical = Math.abs(latitude) < 23.5;
  const isNorthernHemisphere = latitude > 0;
  const month = new Date().getMonth();
  const isSummer = isNorthernHemisphere ? month >= 5 && month <= 8 : month <= 1 || month >= 11;
  
  const baseTemp = isTropical 
    ? 28 + Math.random() * 4 
    : isSummer 
      ? 25 + Math.random() * 10 
      : 10 + Math.random() * 10;

  const conditions = ['Clear', 'Clouds', 'Partly Cloudy', 'Light Rain'];
  const randomCondition = conditions[Math.floor(Math.random() * conditions.length)];

  const current: CurrentWeather = {
    temp: Math.round(baseTemp),
    feels_like: Math.round(baseTemp + 2),
    temp_min: Math.round(baseTemp - 3),
    temp_max: Math.round(baseTemp + 5),
    humidity: Math.round(50 + Math.random() * 40),
    pressure: Math.round(1010 + Math.random() * 20),
    wind_speed: Math.round(5 + Math.random() * 15),
    wind_direction: Math.round(Math.random() * 360),
    clouds: Math.round(Math.random() * 100),
    uvi: Math.round(Math.random() * 8),
    visibility: 10,
    condition: {
      id: 800,
      main: randomCondition,
      description: randomCondition.toLowerCase(),
      icon: randomCondition === 'Clear' ? '01d' : randomCondition === 'Clouds' ? '03d' : '10d'
    },
    sunrise: new Date().setHours(6, 0, 0, 0) / 1000,
    sunset: new Date().setHours(18, 30, 0, 0) / 1000
  };

  // Generate 7-day forecast
  const forecast: DailyForecast[] = [];
  for (let i = 0; i < 7; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i);
    
    forecast.push({
      date: date.toISOString().split('T')[0],
      temp_min: Math.round(baseTemp - 3 + Math.random() * 2),
      temp_max: Math.round(baseTemp + 5 + Math.random() * 3),
      humidity: Math.round(50 + Math.random() * 40),
      wind_speed: Math.round(5 + Math.random() * 15),
      condition: {
        id: 800,
        main: conditions[Math.floor(Math.random() * conditions.length)],
        description: 'scattered clouds',
        icon: '03d'
      },
      precipitation_probability: Math.round(Math.random() * 60),
      uvi: Math.round(Math.random() * 8)
    });
  }

  const travel_recommendation = generateTravelRecommendation(current, forecast, latitude);

  return {
    location: {
      name: locationName || 'Mock Location',
      country: 'N/A',
      latitude,
      longitude
    },
    current,
    forecast,
    alerts: [],
    travel_recommendation,
    last_updated: new Date().toISOString()
  };
}

/**
 * Get weather for a room property by ID
 */
export async function getWeatherForRoom(roomId: number): Promise<WeatherData | null> {
  try {
    const room = await prisma.room.findUnique({
      where: { id: roomId },
      select: {
        id: true,
        name: true,
        latitude: true,
        longitude: true,
        location: true,
        address: true
      }
    });

    if (!room || !room.latitude || !room.longitude) {
      return null;
    }

    return getWeatherForLocation(
      room.latitude,
      room.longitude,
      room.location || room.address || room.name
    );
  } catch (error) {
    console.error('Error fetching weather for room:', error);
    return null;
  }
}

/**
 * Get extended forecast (30 days) using historical averages
 * This is useful for long-term planning
 */
export async function getExtendedForecast(
  latitude: number,
  longitude: number
): Promise<{ date: string; estimated_temp_min: number; estimated_temp_max: number; precipitation_chance: number }[]> {
  const month = new Date().getMonth();
  const isNorthernHemisphere = latitude > 0;
  
  // Monthly temperature adjustments (simplified seasonal model)
  const seasonalAdjustments = isNorthernHemisphere
    ? [0, 1, 3, 6, 9, 10, 10, 9, 7, 4, 2, 0] // Northern hemisphere
    : [10, 10, 9, 7, 4, 2, 0, 1, 3, 6, 9, 10]; // Southern hemisphere

  const baseTemp = 20 + (Math.abs(latitude) < 23.5 ? 10 : Math.abs(latitude) < 45 ? 5 : 0);
  const forecast = [];

  for (let i = 0; i < 30; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i);
    
    const forecastMonth = date.getMonth();
    const adjustment = seasonalAdjustments[forecastMonth] - seasonalAdjustments[month];
    
    forecast.push({
      date: date.toISOString().split('T')[0],
      estimated_temp_min: Math.round(baseTemp + adjustment - 5 + Math.random() * 2),
      estimated_temp_max: Math.round(baseTemp + adjustment + 5 + Math.random() * 3),
      precipitation_chance: Math.round(20 + Math.random() * 40)
    });
  }

  return forecast;
}

export default {
  getWeatherForLocation,
  getWeatherForRoom,
  getExtendedForecast
};