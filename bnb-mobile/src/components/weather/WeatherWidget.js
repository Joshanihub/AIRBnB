/**
 * WeatherWidget - Mobile weather display component
 * Shows current weather, forecast, and travel recommendations
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { 
  Sun, Cloud, CloudRain, Wind, Droplets, Thermometer, 
  Eye, Calendar, ChevronRight, AlertTriangle, MapPin,
  Umbrella, Shirt, Zap
} from 'lucide-react-native';
import { getWeatherForRoom, getWeatherForLocation, getScoreColor, getScoreText } from '../../services/weatherService';import { Colors } from '../../constants/colors';


const COLORS = {
  cream: '#FFFCF2',
  silver: '#CCC5B9', 
  accent: Colors.brand,
  dark: '#252422',
  glass: '#403D39',
  success: Colors.success,
  warning: '#EAB308',
  error: Colors.error,
  info: Colors.info,
};

// Get weather icon based on condition
const WeatherIcon = ({ condition, size = 32, color = COLORS.cream }) => {
  const conditionLower = condition?.toLowerCase() || 'clear';
  
  switch (conditionLower) {
    case 'clear':
    case 'sunny':
      return <Sun size={size} color={color} />;
    case 'clouds':
    case 'cloudy':
    case 'overcast':
      return <Cloud size={size} color={color} />;
    case 'rain':
    case 'drizzle':
    case 'shower':
      return <CloudRain size={size} color={color} />;
    case 'thunderstorm':
    case 'storm':
      return <Zap size={size} color={color} />;
    default:
      return <Sun size={size} color={color} />;
  }
};

export default function WeatherWidget({ roomId, latitude, longitude, locationName, compact = false }) {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    fetchWeather();
  }, [roomId, latitude, longitude]);

  const fetchWeather = async () => {
    try {
      setLoading(true);
      setError(null);
      
      let data;
      if (roomId) {
        data = await getWeatherForRoom(roomId);
      } else if (latitude && longitude) {
        data = await getWeatherForLocation(latitude, longitude, locationName);
      }
      
      setWeather(data);
    } catch (err) {
      setError('Unable to load weather data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="small" color={COLORS.accent} />
        <Text style={styles.loadingText}>Loading weather...</Text>
      </View>
    );
  }

  if (error || !weather) {
    return (
      <View style={styles.errorContainer}>
        <Cloud size={24} color={COLORS.silver} />
        <Text style={styles.errorText}>Weather unavailable</Text>
      </View>
    );
  }

  const { current, forecast, travel_recommendation, location } = weather;

  // Compact version for small spaces
  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <View style={styles.compactLeft}>
          <WeatherIcon condition={current.condition.main} size={28} />
          <View style={styles.compactInfo}>
            <Text style={styles.compactTemp}>{current.temp}°C</Text>
            <Text style={styles.compactDesc}>{current.condition.description}</Text>
          </View>
        </View>
        <View style={[styles.scoreBadge, { backgroundColor: getScoreColor(travel_recommendation.overall_score) + '20' }]}>
          <Text style={[styles.scoreText, { color: getScoreColor(travel_recommendation.overall_score) }]}>
            {travel_recommendation.overall_score}/10
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <WeatherIcon condition={current.condition.main} size={40} color={COLORS.accent} />
          <View style={styles.headerInfo}>
            <View style={styles.locationRow}>
              <MapPin size={12} color={COLORS.accent} />
              <Text style={styles.locationText}>{location.name}</Text>
            </View>
            <Text style={styles.temp}>{current.temp}°C</Text>
            <Text style={styles.condition}>{current.condition.description}</Text>
          </View>
        </View>
        
        {/* Travel Score */}
        <View style={[styles.scoreCircle, { borderColor: getScoreColor(travel_recommendation.overall_score) }]}>
          <Text style={[styles.scoreNumber, { color: getScoreColor(travel_recommendation.overall_score) }]}>
            {travel_recommendation.overall_score}
          </Text>
          <Text style={styles.scoreLabel}>Score</Text>
        </View>
      </View>

      {/* Weather Details Grid */}
      <View style={styles.detailsGrid}>
        <View style={styles.detailItem}>
          <Thermometer size={16} color={COLORS.accent} />
          <Text style={styles.detailLabel}>Feels Like</Text>
          <Text style={styles.detailValue}>{current.feels_like}°C</Text>
        </View>
        <View style={styles.detailItem}>
          <Droplets size={16} color={COLORS.info} />
          <Text style={styles.detailLabel}>Humidity</Text>
          <Text style={styles.detailValue}>{current.humidity}%</Text>
        </View>
        <View style={styles.detailItem}>
          <Wind size={16} color={COLORS.success} />
          <Text style={styles.detailLabel}>Wind</Text>
          <Text style={styles.detailValue}>{current.wind_speed} km/h</Text>
        </View>
        <View style={styles.detailItem}>
          <Eye size={16} color={COLORS.warning} />
          <Text style={styles.detailLabel}>Visibility</Text>
          <Text style={styles.detailValue}>{current.visibility} km</Text>
        </View>
      </View>

      {/* 7-Day Forecast Toggle */}
      <TouchableOpacity 
        style={styles.forecastToggle}
        onPress={() => setExpanded(!expanded)}
      >
        <View style={styles.forecastHeader}>
          <Calendar size={16} color={COLORS.accent} />
          <Text style={styles.forecastTitle}>7-Day Forecast</Text>
        </View>
        <ChevronRight 
          size={16} 
          color={COLORS.silver} 
          style={{ transform: [{ rotate: expanded ? '90deg' : '0deg' }] }}
        />
      </TouchableOpacity>

      {expanded && forecast && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.forecastScroll}>
          {forecast.slice(0, 7).map((day, index) => (
            <View key={day.date} style={[styles.forecastDay, index === 0 && styles.forecastDayActive]}>
              <Text style={[styles.forecastDayName, index === 0 && { color: COLORS.accent }]}>
                {index === 0 ? 'Today' : new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}
              </Text>
              <WeatherIcon condition={day.condition.main} size={24} />
              <Text style={styles.forecastHigh}>{day.temp_max}°</Text>
              <Text style={styles.forecastLow}>{day.temp_min}°</Text>
              {day.precipitation_probability > 20 && (
                <View style={styles.precipRow}>
                  <Droplets size={10} color={COLORS.info} />
                  <Text style={styles.precipText}>{day.precipitation_probability}%</Text>
                </View>
              )}
            </View>
          ))}
        </ScrollView>
      )}

      {/* Travel Recommendations */}
      {travel_recommendation && (
        <View style={styles.recommendations}>
          <View style={styles.recHeader}>
            <Umbrella size={16} color={COLORS.accent} />
            <Text style={styles.recTitle}>Travel Tips</Text>
          </View>
          
          {/* Conditions */}
          {travel_recommendation.conditions.length > 0 && (
            <View style={styles.conditionsRow}>
              {travel_recommendation.conditions.slice(0, 3).map((condition, i) => (
                <View key={i} style={styles.conditionTag}>
                  <Text style={styles.conditionTagText}>{condition}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Warnings */}
          {travel_recommendation.warnings.length > 0 && (
            <View style={styles.warningsBox}>
              <AlertTriangle size={14} color={COLORS.warning} />
              <Text style={styles.warningText}>{travel_recommendation.warnings[0]}</Text>
            </View>
          )}

          {/* Packing Suggestions */}
          {travel_recommendation.packing_suggestions.length > 0 && (
            <View style={styles.packingSection}>
              <View style={styles.packingHeader}>
                <Shirt size={14} color={COLORS.silver} />
                <Text style={styles.packingTitle}>Pack</Text>
              </View>
              <Text style={styles.packingItems}>
                {travel_recommendation.packing_suggestions.slice(0, 4).join(' • ')}
              </Text>
            </View>
          )}

          {/* Climate Type */}
          <View style={styles.climateBadge}>
            <Text style={styles.climateText}>{travel_recommendation.climate_type} Climate</Text>
          </View>
        </View>
      )}

      {/* Last Updated */}
      <Text style={styles.lastUpdated}>
        Updated {new Date(weather.last_updated).toLocaleTimeString()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.glass,
    borderRadius: 20,
    padding: 16,
    marginVertical: 8,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    backgroundColor: COLORS.glass,
    borderRadius: 16,
    marginVertical: 8,
  },
  loadingText: {
    color: COLORS.silver,
    marginLeft: 10,
    fontSize: 14,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    backgroundColor: COLORS.glass,
    borderRadius: 16,
    marginVertical: 8,
  },
  errorText: {
    color: COLORS.silver,
    marginLeft: 10,
    fontSize: 14,
  },
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.glass,
    borderRadius: 12,
    padding: 12,
  },
  compactLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  compactInfo: {
    marginLeft: 12,
  },
  compactTemp: {
    color: COLORS.cream,
    fontSize: 20,
    fontWeight: 'bold',
  },
  compactDesc: {
    color: COLORS.silver,
    fontSize: 12,
    textTransform: 'capitalize',
  },
  scoreBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  scoreText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  headerInfo: {
    marginLeft: 12,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  locationText: {
    color: COLORS.silver,
    fontSize: 12,
    marginLeft: 4,
  },
  temp: {
    color: COLORS.cream,
    fontSize: 36,
    fontWeight: 'bold',
  },
  condition: {
    color: COLORS.silver,
    fontSize: 14,
    textTransform: 'capitalize',
  },
  scoreCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreNumber: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  scoreLabel: {
    color: COLORS.silver,
    fontSize: 10,
    textTransform: 'uppercase',
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  detailItem: {
    width: '50%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  detailLabel: {
    color: COLORS.silver,
    fontSize: 12,
    marginLeft: 8,
    flex: 1,
  },
  detailValue: {
    color: COLORS.cream,
    fontSize: 14,
    fontWeight: '600',
  },
  forecastToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  forecastHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  forecastTitle: {
    color: COLORS.cream,
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  forecastScroll: {
    marginVertical: 12,
  },
  forecastDay: {
    alignItems: 'center',
    padding: 12,
    marginRight: 8,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.05)',
    minWidth: 70,
  },
  forecastDayActive: {
    backgroundColor: 'rgba(235,94,40,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(235,94,40,0.3)',
  },
  forecastDayName: {
    color: COLORS.silver,
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 8,
  },
  forecastHigh: {
    color: COLORS.cream,
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 8,
  },
  forecastLow: {
    color: COLORS.silver,
    fontSize: 12,
  },
  precipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  precipText: {
    color: COLORS.info,
    fontSize: 10,
    marginLeft: 2,
  },
  recommendations: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  recHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  recTitle: {
    color: COLORS.cream,
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  conditionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  conditionTag: {
    backgroundColor: 'rgba(235,94,40,0.1)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(235,94,40,0.2)',
  },
  conditionTagText: {
    color: COLORS.cream,
    fontSize: 11,
  },
  warningsBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(234,179,8,0.1)',
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
  },
  warningText: {
    color: COLORS.warning,
    fontSize: 12,
    marginLeft: 8,
    flex: 1,
  },
  packingSection: {
    marginBottom: 12,
  },
  packingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  packingTitle: {
    color: COLORS.silver,
    fontSize: 12,
    marginLeft: 6,
  },
  packingItems: {
    color: COLORS.cream,
    fontSize: 12,
    lineHeight: 18,
  },
  climateBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.05)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  climateText: {
    color: COLORS.silver,
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  lastUpdated: {
    color: COLORS.silver,
    fontSize: 10,
    textAlign: 'center',
    marginTop: 12,
    opacity: 0.6,
  },
});