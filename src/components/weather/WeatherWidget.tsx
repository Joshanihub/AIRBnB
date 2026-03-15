'use client';

import { useState, useEffect, useCallback } from 'react';
import { 
  Sun, Cloud, CloudRain, CloudSnow, Wind, Droplets, Thermometer, 
  Eye, Sunrise, Sunset, MapPin, Calendar, ChevronRight, AlertTriangle,
  Umbrella, Shirt, ThermometerSun, CloudFog, Zap, Loader2,
  CloudSun, CloudDrizzle, Snowflake
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';
import api from '@/services/api';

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

interface TravelRecommendation {
  overall_score: number;
  conditions: string[];
  packing_suggestions: string[];
  best_activities: string[];
  warnings: string[];
  climate_type: string;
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
  alerts: any[];
  travel_recommendation: TravelRecommendation;
  last_updated: string;
}

interface WeatherWidgetProps {
  roomId?: number;
  latitude?: number;
  longitude?: number;
  locationName?: string;
  compact?: boolean;
  showForecast?: boolean;
  showRecommendations?: boolean;
  className?: string;
}

// Weather icon mapping
const getWeatherIcon = (condition: string, size: number = 24) => {
  const iconClass = `w-${size} h-${size}`;
  switch (condition.toLowerCase()) {
    case 'clear':
      return <Sun className="text-yellow-400" size={size} />;
    case 'clouds':
      return <Cloud className="text-gray-400" size={size} />;
    case 'cloud':
      return <Cloud className="text-gray-400" size={size} />;
    case 'rain':
      return <CloudRain className="text-blue-400" size={size} />;
    case 'drizzle':
      return <CloudDrizzle className="text-blue-300" size={size} />;
    case 'thunderstorm':
      return <Zap className="text-purple-400" size={size} />;
    case 'snow':
      return <Snowflake className="text-blue-200" size={size} />;
    case 'mist':
    case 'fog':
    case 'haze':
      return <CloudFog className="text-gray-400" size={size} />;
    case 'partly cloudy':
      return <CloudSun className="text-yellow-300" size={size} />;
    default:
      return <Sun className="text-yellow-400" size={size} />;
  }
};

// Score color mapping
const getScoreColor = (score: number) => {
  if (score >= 8) return 'text-green-400 bg-green-400/10';
  if (score >= 6) return 'text-yellow-400 bg-yellow-400/10';
  if (score >= 4) return 'text-orange-400 bg-orange-400/10';
  return 'text-red-400 bg-red-400/10';
};

// Format time from unix timestamp
const formatTime = (timestamp: number) => {
  return new Date(timestamp * 1000).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });
};

// Format date
const formatDate = (dateStr: string) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
};

// Wind direction to text
const getWindDirection = (degrees: number) => {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return directions[Math.round(degrees / 45) % 8];
};

export default function WeatherWidget({
  roomId,
  latitude,
  longitude,
  locationName,
  compact = false,
  showForecast = true,
  showRecommendations = true,
  className
}: WeatherWidgetProps) {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedForecast, setExpandedForecast] = useState(false);

  const fetchWeather = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      let endpoint = '';
      let params: any = {};

      if (roomId) {
        endpoint = `/weather/room/${roomId}`;
      } else if (latitude && longitude) {
        endpoint = '/weather/location';
        params = { latitude, longitude, locationName };
      } else {
        setError('No location provided');
        setLoading(false);
        return;
      }

      const response = await api.get(endpoint, { params });
      setWeather(response.data.data);
    } catch (err: any) {
      console.error('Failed to fetch weather:', err);
      setError('Unable to load weather data');
    } finally {
      setLoading(false);
    }
  }, [roomId, latitude, longitude, locationName]);

  useEffect(() => {
    fetchWeather();
  }, [fetchWeather]);

  // Loading state
  if (loading) {
    return (
      <div className={clsx(
        'glass-panel rounded-[32px] p-6 border border-white/5',
        compact ? 'animate-pulse' : 'animate-pulse',
        className
      )}>
        <div className="flex items-center gap-4 mb-4">
          <div className="w-12 h-12 bg-white/10 rounded-xl" />
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-white/10 rounded w-1/2" />
            <div className="h-3 bg-white/10 rounded w-1/3" />
          </div>
        </div>
        {!compact && (
          <div className="space-y-3 mt-6">
            <div className="h-3 bg-white/10 rounded w-full" />
            <div className="h-3 bg-white/10 rounded w-3/4" />
          </div>
        )}
      </div>
    );
  }

  // Error state
  if (error || !weather) {
    return (
      <div className={clsx(
        'glass-panel rounded-[32px] p-6 border border-white/5',
        className
      )}>
        <div className="flex items-center gap-3 text-bnb-text-secondary">
          <Cloud className="w-8 h-8" />
          <div>
            <p className="text-sm font-medium text-bnb-text-primary">Weather Unavailable</p>
            <p className="text-xs">{error || 'Check back later for weather updates'}</p>
          </div>
        </div>
      </div>
    );
  }

  const { current, forecast, travel_recommendation, location } = weather;

  // Compact version for smaller spaces
  if (compact) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={clsx(
          'glass-panel rounded-2xl p-4 border border-white/5',
          className
        )}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {getWeatherIcon(current.condition.main, 32)}
            <div>
              <p className="text-2xl font-bold text-bnb-cream">{current.temp}°C</p>
              <p className="text-xs text-bnb-text-secondary capitalize">{current.condition.description}</p>
            </div>
          </div>
          <div className="text-right">
            <div className={clsx(
              'inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold',
              getScoreColor(travel_recommendation.overall_score)
            )}>
              <Sun className="w-3 h-3" />
              {travel_recommendation.overall_score}/10
            </div>
            <p className="text-[10px] text-bnb-text-muted mt-1 uppercase tracking-wider">
              {travel_recommendation.climate_type}
            </p>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={clsx('space-y-6', className)}
    >
      {/* Main Weather Card */}
      <div className="glass-panel rounded-[40px] p-8 border border-white/5">
        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500/20 to-cyan-500/10 flex items-center justify-center">
              {getWeatherIcon(current.condition.main, 36)}
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <MapPin className="w-4 h-4 text-bnb-accent" />
                <span className="text-sm font-medium text-bnb-cream">{location.name}</span>
                {location.country && (
                  <span className="text-xs text-bnb-text-muted">({location.country})</span>
                )}
              </div>
              <p className="text-4xl font-bold text-bnb-cream tracking-tight">{current.temp}°C</p>
              <p className="text-sm text-bnb-text-secondary capitalize">{current.condition.description}</p>
            </div>
          </div>
          
          {/* Travel Score */}
          <div className="text-center">
            <div className={clsx(
              'inline-flex flex-col items-center gap-1 px-4 py-3 rounded-2xl',
              getScoreColor(travel_recommendation.overall_score)
            )}>
              <span className="text-3xl font-bold">{travel_recommendation.overall_score}</span>
              <span className="text-[10px] uppercase tracking-wider font-bold opacity-70">Travel Score</span>
            </div>
            <p className="text-[10px] text-bnb-text-muted mt-2 uppercase tracking-wider font-bold">
              {travel_recommendation.climate_type} Climate
            </p>
          </div>
        </div>

        {/* Weather Details Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5">
            <div className="flex items-center gap-2 mb-2">
              <Thermometer className="w-4 h-4 text-bnb-accent" />
              <span className="text-[10px] text-bnb-text-muted uppercase tracking-wider font-bold">Feels Like</span>
            </div>
            <p className="text-xl font-bold text-bnb-cream">{current.feels_like}°C</p>
          </div>
          
          <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5">
            <div className="flex items-center gap-2 mb-2">
              <Droplets className="w-4 h-4 text-blue-400" />
              <span className="text-[10px] text-bnb-text-muted uppercase tracking-wider font-bold">Humidity</span>
            </div>
            <p className="text-xl font-bold text-bnb-cream">{current.humidity}%</p>
          </div>
          
          <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5">
            <div className="flex items-center gap-2 mb-2">
              <Wind className="w-4 h-4 text-cyan-400" />
              <span className="text-[10px] text-bnb-text-muted uppercase tracking-wider font-bold">Wind</span>
            </div>
            <p className="text-xl font-bold text-bnb-cream">{current.wind_speed} km/h</p>
            <p className="text-xs text-bnb-text-secondary">{getWindDirection(current.wind_direction)}</p>
          </div>
          
          <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5">
            <div className="flex items-center gap-2 mb-2">
              <Eye className="w-4 h-4 text-purple-400" />
              <span className="text-[10px] text-bnb-text-muted uppercase tracking-wider font-bold">Visibility</span>
            </div>
            <p className="text-xl font-bold text-bnb-cream">{current.visibility} km</p>
          </div>
        </div>

        {/* Sunrise/Sunset */}
        <div className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-orange-500/10 via-transparent to-purple-500/10 border border-white/5">
          <div className="flex items-center gap-3">
            <Sunrise className="w-5 h-5 text-orange-400" />
            <div>
              <p className="text-[10px] text-bnb-text-muted uppercase tracking-wider font-bold">Sunrise</p>
              <p className="text-sm font-bold text-bnb-cream">{formatTime(current.sunrise)}</p>
            </div>
          </div>
          
          <div className="h-8 w-px bg-white/10" />
          
          <div className="flex items-center gap-3">
            <Sunset className="w-5 h-5 text-purple-400" />
            <div>
              <p className="text-[10px] text-bnb-text-muted uppercase tracking-wider font-bold">Sunset</p>
              <p className="text-sm font-bold text-bnb-cream">{formatTime(current.sunset)}</p>
            </div>
          </div>
          
          <div className="h-8 w-px bg-white/10" />
          
          <div className="flex items-center gap-3">
            <Sun className="w-5 h-5 text-yellow-400" />
            <div>
              <p className="text-[10px] text-bnb-text-muted uppercase tracking-wider font-bold">UV Index</p>
              <p className="text-sm font-bold text-bnb-cream">{current.uvi} {current.uvi > 5 ? '(High)' : current.uvi > 2 ? '(Moderate)' : '(Low)'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* 7-Day Forecast */}
      {showForecast && forecast.length > 0 && (
        <div className="glass-panel rounded-[32px] p-6 border border-white/5">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-bnb-cream flex items-center gap-2">
              <Calendar className="w-5 h-5 text-bnb-accent" />
              7-Day Forecast
            </h3>
            <button
              onClick={() => setExpandedForecast(!expandedForecast)}
              className="text-xs text-bnb-accent hover:text-bnb-cream transition-colors flex items-center gap-1"
            >
              {expandedForecast ? 'Show less' : 'Show all'}
              <ChevronRight className={clsx(
                'w-4 h-4 transition-transform',
                expandedForecast && 'rotate-90'
              )} />
            </button>
          </div>
          
          <div className={clsx(
            'grid gap-3 transition-all',
            expandedForecast ? 'grid-cols-1 md:grid-cols-7' : 'grid-cols-3 md:grid-cols-7'
          )}>
            {forecast.slice(0, expandedForecast ? 7 : 5).map((day, index) => (
              <motion.div
                key={day.date}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className={clsx(
                  'p-4 rounded-2xl text-center transition-all',
                  index === 0 
                    ? 'bg-bnb-accent/10 border border-bnb-accent/20' 
                    : 'bg-white/[0.02] border border-white/5 hover:bg-white/[0.04]'
                )}
              >
                <p className={clsx(
                  'text-[10px] font-bold uppercase tracking-wider mb-2',
                  index === 0 ? 'text-bnb-accent' : 'text-bnb-text-muted'
                )}>
                  {index === 0 ? 'Today' : formatDate(day.date).split(',')[0]}
                </p>
                <div className="flex justify-center mb-2">
                  {getWeatherIcon(day.condition.main, 24)}
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-bold text-bnb-cream">{day.temp_max}°</p>
                  <p className="text-xs text-bnb-text-muted">{day.temp_min}°</p>
                </div>
                {day.precipitation_probability > 20 && (
                  <div className="flex items-center justify-center gap-1 mt-2">
                    <Droplets className="w-3 h-3 text-blue-400" />
                    <span className="text-[10px] text-blue-400">{day.precipitation_probability}%</span>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Travel Recommendations */}
      {showRecommendations && travel_recommendation && (
        <div className="glass-panel rounded-[32px] p-6 border border-white/5">
          <h3 className="text-lg font-bold text-bnb-cream mb-6 flex items-center gap-2">
            <Umbrella className="w-5 h-5 text-bnb-accent" />
            What to Know Before You Go
          </h3>
          
          {/* Current Conditions */}
          {travel_recommendation.conditions.length > 0 && (
            <div className="mb-6">
              <p className="text-xs text-bnb-text-muted uppercase tracking-wider font-bold mb-3">Current Conditions</p>
              <div className="flex flex-wrap gap-2">
                {travel_recommendation.conditions.map((condition, i) => (
                  <span 
                    key={i}
                    className="px-3 py-1.5 rounded-full bg-bnb-accent/10 border border-bnb-accent/20 text-xs font-medium text-bnb-cream"
                  >
                    {condition}
                  </span>
                ))}
              </div>
            </div>
          )}
          
          {/* Warnings */}
          {travel_recommendation.warnings.length > 0 && (
            <div className="mb-6 p-4 rounded-2xl bg-yellow-500/5 border border-yellow-500/20">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-yellow-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-yellow-400 uppercase tracking-wider font-bold mb-2">Travel Tips</p>
                  <ul className="space-y-1">
                    {travel_recommendation.warnings.map((warning, i) => (
                      <li key={i} className="text-sm text-bnb-text-secondary">• {warning}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
          
          <div className="grid md:grid-cols-2 gap-6">
            {/* Packing Suggestions */}
            {travel_recommendation.packing_suggestions.length > 0 && (
              <div>
                <p className="text-xs text-bnb-text-muted uppercase tracking-wider font-bold mb-3 flex items-center gap-2">
                  <Shirt className="w-4 h-4" />
                  Suggested Packing
                </p>
                <div className="space-y-2">
                  {travel_recommendation.packing_suggestions.slice(0, 6).map((item, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-bnb-text-secondary">
                      <div className="w-1.5 h-1.5 rounded-full bg-bnb-accent" />
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* Best Activities */}
            {travel_recommendation.best_activities.length > 0 && (
              <div>
                <p className="text-xs text-bnb-text-muted uppercase tracking-wider font-bold mb-3 flex items-center gap-2">
                  <Zap className="w-4 h-4" />
                  Best Activities
                </p>
                <div className="space-y-2">
                  {travel_recommendation.best_activities.map((activity, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-bnb-text-secondary">
                      <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
                      {activity}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      
      {/* Last Updated */}
      <p className="text-center text-[10px] text-bnb-silver/30">
        Weather data updated {new Date(weather.last_updated).toLocaleString()}
      </p>
    </motion.div>
  );
}