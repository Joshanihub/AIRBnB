/**
 * Advanced Search with AI Recommendations - World-class intelligent search
 * Machine learning powered recommendations and smart search algorithms
 */

import React, { createContext, useContext, useReducer, useEffect, useCallback, useMemo, useRef, useState } from 'react';
import { debounce } from 'lodash';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView } from 'react-native';import { Colors } from '../../constants/colors';


// =============================================================================
// SEARCH CONTEXT
// =============================================================================
const SearchContext = createContext();

// =============================================================================
// SEARCH TYPES
// =============================================================================
export const SEARCH_TYPES = {
  PROPERTIES: 'properties',
  EXPERIENCES: 'experiences',
  HOSTS: 'hosts',
  LOCATIONS: 'locations',
  ACTIVITIES: 'activities',
};

export const RECOMMENDATION_TYPES = {
  TRENDING: 'trending',
  PERSONALIZED: 'personalized',
  SIMILAR: 'similar',
  POPULAR: 'popular',
  NEARBY: 'nearby',
  BUDGET_FRIENDLY: 'budget_friendly',
  LUXURY: 'luxury',
};

// =============================================================================
// SEARCH REDUCER
// =============================================================================
const searchReducer = (state, action) => {
  switch (action.type) {
    case 'SET_QUERY':
      return {
        ...state,
        query: action.payload,
        isSearching: true,
      };
    
    case 'SET_RESULTS':
      return {
        ...state,
        results: action.payload,
        isSearching: false,
        lastSearchTime: Date.now(),
      };
    
    case 'SET_RECOMMENDATIONS':
      return {
        ...state,
        recommendations: {
          ...state.recommendations,
          [action.payload.type]: action.payload.data,
        },
      };
    
    case 'SET_FILTERS':
      return {
        ...state,
        filters: { ...state.filters, ...action.payload },
      };
    
    case 'SET_SEARCH_HISTORY':
      return {
        ...state,
        searchHistory: action.payload,
      };
    
    case 'ADD_TO_HISTORY':
      return {
        ...state,
        searchHistory: [action.payload, ...state.searchHistory.slice(0, 19)],
      };
    
    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };
    
    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
        isLoading: false,
        isSearching: false,
      };
    
    case 'CLEAR_SEARCH':
      return {
        ...state,
        query: '',
        results: [],
        isSearching: false,
        error: null,
      };
    
    default:
      return state;
  }
};

// =============================================================================
// HELPER FUNCTIONS (declared first to avoid hoisting issues)
// =============================================================================
const getBaseResults = async (searchType) => {
  // Mock base results - in production, this would query your database
  return [
    {
      id: '1',
      name: 'Luxury Beach Villa',
      description: 'Beautiful beachfront property',
      price: 450,
      rating: 4.8,
      type: 'property',
      stats: { views: 1200, bookings: 89, reviews: 156 },
      recentActivity: 0.8,
    },
    {
      id: '2',
      name: 'Modern City Apartment',
      description: 'Stylish downtown living',
      price: 280,
      rating: 4.6,
      type: 'property',
      stats: { views: 800, bookings: 67, reviews: 98 },
      recentActivity: 0.6,
    },
    // Add more mock results...
  ];
};

const calculateAIScore = (result, query, filters) => {
  let score = 0.5; // Base score
  
  // Text relevance
  if (result.name && query) {
    const queryLower = query.toLowerCase();
    const nameLower = result.name.toLowerCase();
    
    if (nameLower.includes(queryLower)) {
      score += 0.3;
    }
    
    // Exact match bonus
    if (nameLower === queryLower) {
      score += 0.2;
    }
  }
  
  // Filter matching
  if (filters.priceRange) {
    const [min, max] = filters.priceRange;
    if (result.price >= min && result.price <= max) {
      score += 0.1;
    }
  }
  
  if (filters.rating && result.rating >= filters.rating) {
    score += 0.1;
  }
  
  // Popularity boost
  if (result.popularity) {
    score += result.popularity * 0.1;
  }
  
  // Recent activity boost
  if (result.recentActivity) {
    score += result.recentActivity * 0.05;
  }
  
  return Math.min(score, 1.0);
};

const calculateRelevance = (result, query) => {
  if (!query) return 0;
  
  const queryWords = query.toLowerCase().split(' ');
  const resultText = `${result.name} ${result.description}`.toLowerCase();
  
  let relevance = 0;
  queryWords.forEach(word => {
    if (resultText.includes(word)) {
      relevance += 1;
    }
  });
  
  return relevance / queryWords.length;
};

const calculatePopularity = (result) => {
  if (!result.stats) return 0;
  
  const { views, bookings, reviews } = result.stats;
  const popularityScore = (views * 0.3 + bookings * 0.5 + reviews * 0.2) / 1000;
  
  return Math.min(popularityScore, 1.0);
};

const generateAIResults = async (query, filters, searchType) => {
  // Mock AI algorithm - in production, this would use actual ML models
  const baseResults = await getBaseResults(searchType);
  
  // Apply AI ranking algorithm
  const rankedResults = baseResults.map(result => ({
    ...result,
    aiScore: calculateAIScore(result, query, filters),
    relevance: calculateRelevance(result, query),
    popularity: calculatePopularity(result),
  }));
  
  // Sort by AI score
  return rankedResults
    .sort((a, b) => b.aiScore - a.aiScore)
    .filter(result => result.aiScore > 0.3)
    .slice(0, 20);
};

const getTrendingRecommendations = async (searchResults) => {
  // Mock trending data - in production, this would use real analytics
  return [
    {
      id: 'trending1',
      name: 'Luxury Beach Villa',
      type: 'property',
      reason: 'Trending in your area',
      score: 0.95,
    },
    {
      id: 'trending2',
      name: 'City Center Loft',
      type: 'property',
      reason: 'Popular this week',
      score: 0.92,
    },
  ];
};

const getPersonalizedRecommendations = async (query, filters) => {
  // Mock personalization - in production, this would use user behavior data
  return [
    {
      id: 'personal1',
      name: 'Cozy Cottage',
      type: 'property',
      reason: 'Based on your preferences',
      score: 0.88,
    },
    {
      id: 'personal2',
      name: 'Modern Apartment',
      type: 'property',
      reason: 'You might like this',
      score: 0.85,
    },
  ];
};

const getSimilarRecommendations = async (searchResults) => {
  // Mock similarity algorithm - in production, this would use collaborative filtering
  return searchResults.slice(0, 5).map(result => ({
    ...result,
    reason: 'Similar to your search',
    score: result.aiScore * 0.9,
  }));
};

const getBudgetRecommendations = async (searchResults) => {
  const budgetItems = searchResults
    .filter(item => item.price <= 100)
    .slice(0, 5);
  
  return budgetItems.map(item => ({
    ...item,
    reason: 'Budget-friendly option',
    score: item.aiScore * 0.8,
  }));
};

const generateRecommendations = async (query, filters, searchResults) => {
  const recommendations = {};
  
  // Trending recommendations
  recommendations.trending = await getTrendingRecommendations(searchResults);
  
  // Personalized recommendations (based on user history)
  recommendations.personalized = await getPersonalizedRecommendations(query, filters);
  
  // Similar items
  recommendations.similar = await getSimilarRecommendations(searchResults.slice(0, 3));
  
  // Budget-friendly options
  recommendations.budget_friendly = await getBudgetRecommendations(searchResults);
  
  return recommendations;
};

// =============================================================================
// SEARCH PROVIDER
// =============================================================================
export const SearchProvider = ({ children }) => {
  const [state, dispatch] = useReducer(searchReducer, {
    query: '',
    results: [],
    recommendations: {},
    filters: {
      priceRange: [0, 1000],
      propertyType: [],
      amenities: [],
      rating: 0,
      distance: 50,
      dates: null,
      guests: { adults: 2, children: 0 },
    },
    searchHistory: [],
    isSearching: false,
    isLoading: false,
    lastSearchTime: null,
    error: null,
  });

  // AI-powered search algorithm
  const performAISearch = useCallback(async (query, filters, searchType) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      
      // Simulate AI processing
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Mock AI search results - in production, this would call your ML service
      const aiResults = await generateAIResults(query, filters, searchType);
      
      dispatch({ type: 'SET_RESULTS', payload: aiResults });
      
      // Generate recommendations based on search
      const recommendations = await generateRecommendations(query, filters, aiResults);
      
      Object.keys(recommendations).forEach(type => {
        dispatch({
          type: 'SET_RECOMMENDATIONS',
          payload: { type, data: recommendations[type] }
        });
      });
      
      return aiResults;
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
      throw error;
    }
  }, []);


  // Debounced search - timestamp captured at execution time in callback (not render)
  const debouncedSearch = useMemo(
    () => debounce(async (query, filters, searchType) => {
      if (query.trim()) {
        await performAISearch(query, filters, searchType);
        
        // Add to search history - timestamp captured at execution time
        dispatch({
          type: 'ADD_TO_HISTORY',
          payload: {
            query,
            filters: { ...filters },
            timestamp: Date.now(), // eslint-disable-line react-hooks/purity
            searchType,
          },
        });
      } else {
        dispatch({ type: 'CLEAR_SEARCH' });
      }
    }, 500),
    [performAISearch]
  );

  // Search function
  const search = useCallback((query, searchType = SEARCH_TYPES.PROPERTIES) => {
    dispatch({ type: 'SET_QUERY', payload: query });
    debouncedSearch(query, state.filters, searchType);
  }, [debouncedSearch, state.filters]);

  // Update filters
  const updateFilters = useCallback((filters) => {
    dispatch({ type: 'SET_FILTERS', payload: filters });
    
    // Re-search with new filters
    if (state.query) {
      debouncedSearch(state.query, { ...state.filters, ...filters }, SEARCH_TYPES.PROPERTIES);
    }
  }, [debouncedSearch, state.query, state.filters]);

  // Clear search
  const clearSearch = useCallback(() => {
    dispatch({ type: 'CLEAR_SEARCH' });
  }, []);

  // Get search suggestions
  const getSearchSuggestions = useCallback(async (query) => {
    if (!query || query.length < 2) return [];
    
    // Mock suggestions - in production, this would use autocomplete API
    const suggestions = [
      `${query} in New York`,
      `${query} near me`,
      `${query} with pool`,
      `${query} pet friendly`,
      `${query} luxury`,
    ];
    
    return suggestions.slice(0, 5);
  }, []);

  // Get popular searches
  const getPopularSearches = useCallback(async () => {
    // Mock popular searches - in production, this would use analytics data
    return [
      'Beach houses',
      'City apartments',
      'Mountain cabins',
      'Lake houses',
      'Desert homes',
    ];
  }, []);

  // Save search to history
  const saveSearch = useCallback((searchData) => {
    dispatch({ type: 'ADD_TO_HISTORY', payload: searchData });
  }, []);

  // Load search history
  const loadSearchHistory = useCallback(async () => {
    // Mock loading from storage - in production, this would load from AsyncStorage
    const mockHistory = [
      {
        query: 'Beach house',
        filters: { priceRange: [100, 500] },
        timestamp: Date.now() - 86400000,
        searchType: SEARCH_TYPES.PROPERTIES,
      },
      {
        query: 'City apartment',
        filters: { guests: { adults: 2 } },
        timestamp: Date.now() - 172800000,
        searchType: SEARCH_TYPES.PROPERTIES,
      },
    ];
    
    dispatch({ type: 'SET_SEARCH_HISTORY', payload: mockHistory });
  }, []);

  // Initialize
  useEffect(() => {
    loadSearchHistory();
  }, [loadSearchHistory]);

  const value = {
    ...state,
    search,
    updateFilters,
    clearSearch,
    getSearchSuggestions,
    getPopularSearches,
    saveSearch,
    loadSearchHistory,
  };

  return (
    <SearchContext.Provider value={value}>
      {children}
    </SearchContext.Provider>
  );
};

// =============================================================================
// USE SEARCH HOOK
// =============================================================================
export const useSearch = () => {
  const context = useContext(SearchContext);
  if (!context) {
    throw new Error('useSearch must be used within a SearchProvider');
  }
  return context;
};

// =============================================================================
// SEARCH INPUT COMPONENT
// =============================================================================
export const AISearchInput = ({ 
  placeholder = 'Search properties, experiences, and more...',
  onSearch,
  style,
  showSuggestions = true,
}) => {
  const { query, search, getSearchSuggestions, getPopularSearches } = useSearch();
  const [suggestions, setSuggestions] = useState([]);
  const [showPopular, setShowPopular] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  // Debounced suggestions
  const debouncedSuggestions = useMemo(
    () => debounce(async (q) => {
      if (q) {
        const sugg = await getSearchSuggestions(q);
        setSuggestions(sugg);
        setShowPopular(false);
      } else {
        const popular = await getPopularSearches();
        setSuggestions(popular);
        setShowPopular(true);
      }
    }, 300),
    [getSearchSuggestions, getPopularSearches]
  );

  useEffect(() => {
    debouncedSuggestions(query);
  }, [query, debouncedSuggestions]);

  const handleSearch = (searchQuery) => {
    search(searchQuery);
    setIsFocused(false);
    onSearch?.(searchQuery);
  };

  return (
    <View style={[styles.searchContainer, style]}>
      <TextInput
        style={styles.searchInput}
        value={query}
        onChangeText={search}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setTimeout(() => setIsFocused(false), 200)}
        placeholder={placeholder}
        placeholderTextColor=Colors.gray400
        returnKeyType="search"
        onSubmitEditing={() => handleSearch(query)}
      />
      
      {showSuggestions && isFocused && (
        <View style={styles.suggestionsContainer}>
          {suggestions.map((suggestion, index) => (
            <TouchableOpacity
              key={index}
              style={styles.suggestionItem}
              onPress={() => handleSearch(suggestion)}
            >
              <Text style={styles.suggestionText}>{suggestion}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
};

// =============================================================================
// RECOMMENDATIONS COMPONENT
// =============================================================================
export const AIRecommendations = ({ title, type, limit = 5, style }) => {
  const { recommendations } = useSearch();
  const items = recommendations[type] || [];

  if (!items || items.length === 0) {
    return null;
  }

  return (
    <View style={[styles.recommendationsContainer, style]}>
      <Text style={styles.recommendationsTitle}>{title}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {items.slice(0, limit).map((item, index) => (
          <View key={item.id || index} style={styles.recommendationItem}>
            <Text style={styles.recommendationName}>{item.name}</Text>
            <Text style={styles.recommendationReason}>{item.reason}</Text>
            <Text style={styles.recommendationScore}>
              {Math.round(item.score * 100)}% match
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

// =============================================================================
// SEARCH HISTORY COMPONENT
// =============================================================================
export const SearchHistory = ({ style, onSelect }) => {
  const { searchHistory, search } = useSearch();

  const handleSelect = (historyItem) => {
    search(historyItem.query);
    onSelect?.(historyItem);
  };

  return (
    <View style={[styles.historyContainer, style]}>
      <Text style={styles.historyTitle}>Recent Searches</Text>
      {searchHistory.map((item, index) => (
        <TouchableOpacity
          key={index}
          style={styles.historyItem}
          onPress={() => handleSelect(item)}
        >
          <Text style={styles.historyQuery}>{item.query}</Text>
          <Text style={styles.historyTime}>
            {formatTime(item.timestamp)}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================
const formatTime = (timestamp) => {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
};


// =============================================================================
// STYLES
// =============================================================================
const styles = StyleSheet.create({
  searchContainer: {
    position: 'relative',
  },
  searchInput: {
    height: 50,
    backgroundColor: Colors.gray100,
    borderRadius: 25,
    paddingHorizontal: 20,
    fontSize: 16,
    borderWidth: 1,
    borderColor: Colors.gray200,
  },
  suggestionsContainer: {
    position: 'absolute',
    top: 55,
    left: 0,
    right: 0,
    backgroundColor: 'white',
    borderRadius: 12,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    zIndex: 1000,
  },
  suggestionItem: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray100,
  },
  suggestionText: {
    fontSize: 16,
    color: Colors.gray900,
  },
  recommendationsContainer: {
    marginVertical: 20,
  },
  recommendationsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.gray900,
    marginBottom: 15,
  },
  recommendationItem: {
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
    padding: 15,
    marginRight: 15,
    width: 200,
  },
  recommendationName: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.gray900,
    marginBottom: 5,
  },
  recommendationReason: {
    fontSize: 14,
    color: Colors.gray700,
    marginBottom: 5,
  },
  recommendationScore: {
    fontSize: 12,
    color: Colors.info,
    fontWeight: '500',
  },
  historyContainer: {
    marginVertical: 20,
  },
  historyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.gray900,
    marginBottom: 15,
  },
  historyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray100,
  },
  historyQuery: {
    fontSize: 16,
    color: Colors.gray900,
  },
  historyTime: {
    fontSize: 14,
    color: Colors.gray400,
  },
});

export default SearchProvider;
