/**
 * Offline Mode & Data Synchronization - World-class offline functionality
 * Cache management, sync strategies, and offline-first architecture
 */

import React, { createContext, useContext, useReducer, useEffect, useCallback, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';import { Colors } from '../../constants/colors';


// =============================================================================
// OFFLINE CONTEXT
// =============================================================================
const OfflineContext = createContext();

// =============================================================================
// SYNC STATES
// =============================================================================
export const SYNC_STATES = {
  IDLE: 'idle',
  SYNCING: 'syncing',
  SUCCESS: 'success',
  ERROR: 'error',
  OFFLINE: 'offline',
};

// =============================================================================
// OFFLINE REDUCER
// =============================================================================
const offlineReducer = (state, action) => {
  switch (action.type) {
    case 'SET_CONNECTION_STATUS':
      return {
        ...state,
        isConnected: action.payload,
        syncState: action.payload ? SYNC_STATES.IDLE : SYNC_STATES.OFFLINE,
      };
    
    case 'SET_SYNC_STATE':
      return {
        ...state,
        syncState: action.payload,
      };
    
    case 'ADD_PENDING_ACTION':
      return {
        ...state,
        pendingActions: [...state.pendingActions, action.payload],
      };
    
    case 'REMOVE_PENDING_ACTION':
      return {
        ...state,
        pendingActions: state.pendingActions.filter(
          action => action.id !== action.payload
        ),
      };
    
    case 'UPDATE_CACHE_SIZE':
      return {
        ...state,
        cacheSize: action.payload,
      };
    
    case 'SET_LAST_SYNC_TIME':
      return {
        ...state,
        lastSyncTime: action.payload,
      };
    
    case 'SET_SYNC_PROGRESS':
      return {
        ...state,
        syncProgress: action.payload,
      };
    
    default:
      return state;
  }
};

// =============================================================================
// OFFLINE PROVIDER
// =============================================================================
export const OfflineProvider = ({ children }) => {
  const [state, dispatch] = useReducer(offlineReducer, {
    isConnected: true,
    syncState: SYNC_STATES.IDLE,
    pendingActions: [],
    cacheSize: 0,
    lastSyncTime: null,
    syncProgress: 0,
  });

  const syncQueue = useRef([]);
  const isSyncing = useRef(false);

  // Process sync queue
  const processSyncQueue = useCallback(async () => {
    if (isSyncing.current || !state.isConnected || state.pendingActions.length === 0) {
      return;
    }
    
    isSyncing.current = true;
    dispatch({ type: 'SET_SYNC_STATE', payload: SYNC_STATES.SYNCING });
    
    try {
      const actions = [...state.pendingActions];
      let successCount = 0;
      let errorCount = 0;
      
      for (let i = 0; i < actions.length; i++) {
        const action = actions[i];
        
        try {
          // Execute the action
          await executeAction(action);
          removePendingAction(action.id);
          successCount++;
          
          // Update progress
          const progress = ((i + 1) / actions.length) * 100;
          dispatch({ type: 'SET_SYNC_PROGRESS', payload: progress });
          
        } catch (error) {
          console.error('Error executing action:', error);
          errorCount++;
          
          // Mark action as failed but keep it for retry
          // Could implement exponential backoff here
        }
      }
      
      dispatch({ type: 'SET_LAST_SYNC_TIME', payload: Date.now() });
      dispatch({ type: 'SET_SYNC_STATE', payload: SYNC_STATES.SUCCESS });
      
      // Show sync result
      if (errorCount > 0) {
        console.log(`Sync completed: ${successCount} success, ${errorCount} errors`);
      } else {
        console.log(`Sync completed: ${successCount} actions synced`);
      }
      
    } catch (error) {
      console.error('Error during sync:', error);
      dispatch({ type: 'SET_SYNC_STATE', payload: SYNC_STATES.ERROR });
    } finally {
      isSyncing.current = false;
      dispatch({ type: 'SET_SYNC_PROGRESS', payload: 0 });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.isConnected, state.pendingActions]);

  // Initialize connection monitoring
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(netState => {
      const isConnected = netState.isConnected && netState.isInternetReachable;
      dispatch({ type: 'SET_CONNECTION_STATUS', payload: isConnected });
      
      if (isConnected) {
        // Start syncing when connection is restored
        processSyncQueue();
      }
    });

    return unsubscribe;
  }, [processSyncQueue]);

  // Get cache size
  const getCacheSize = useCallback(async () => {
    try {
      const keys = await AsyncStorage.getAllKeys();
      let totalSize = 0;
      
      for (const key of keys) {
        const value = await AsyncStorage.getItem(key);
        if (value) {
          totalSize += JSON.stringify(value).length;
        }
      }
      
      dispatch({ type: 'UPDATE_CACHE_SIZE', payload: totalSize });
      return totalSize;
    } catch (error) {
      console.error('Error getting cache size:', error);
      return 0;
    }
  }, []);

  // Cache data with expiration
  const cacheData = useCallback(async (key, data, expirationMinutes = 60) => {
    try {
      const cacheItem = {
        data,
        timestamp: Date.now(),
        expiration: Date.now() + (expirationMinutes * 60 * 1000),
      };
      
      await AsyncStorage.setItem(key, JSON.stringify(cacheItem));
      await getCacheSize();
      
      return true;
    } catch (error) {
      console.error('Error caching data:', error);
      return false;
    }
  }, [getCacheSize]);

  // Get cached data
  const getCachedData = useCallback(async (key) => {
    try {
      const cached = await AsyncStorage.getItem(key);
      if (!cached) return null;
      
      const cacheItem = JSON.parse(cached);
      
      // Check if expired
      if (Date.now() > cacheItem.expiration) {
        await AsyncStorage.removeItem(key);
        return null;
      }
      
      return cacheItem.data;
    } catch (error) {
      console.error('Error getting cached data:', error);
      return null;
    }
  }, []);

  // Clear expired cache
  const clearExpiredCache = useCallback(async () => {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const now = Date.now();
      let clearedCount = 0;
      
      for (const key of keys) {
        const cached = await AsyncStorage.getItem(key);
        if (cached) {
          const cacheItem = JSON.parse(cached);
          if (now > cacheItem.expiration) {
            await AsyncStorage.removeItem(key);
            clearedCount++;
          }
        }
      }
      
      await getCacheSize();
      return clearedCount;
    } catch (error) {
      console.error('Error clearing expired cache:', error);
      return 0;
    }
  }, [getCacheSize]);

  // Remove pending action
  const removePendingAction = useCallback((id) => {
    dispatch({ type: 'REMOVE_PENDING_ACTION', payload: id });
  }, []);

  // Add pending action for sync
  const addPendingAction = useCallback((action) => {
    const pendingAction = {
      id: Date.now().toString(),
      timestamp: Date.now(),
      ...action,
    };
    
    dispatch({ type: 'ADD_PENDING_ACTION', payload: pendingAction });
    
    // Try to sync immediately if online
    if (state.isConnected) {
      processSyncQueue();
    }
    
    return pendingAction.id;
  }, [state.isConnected, processSyncQueue]);

  // Execute individual action
  const executeAction = useCallback(async (action) => {
    switch (action.type) {
      case 'CREATE_BOOKING':
        return await syncCreateBooking(action.data);
      case 'UPDATE_PROFILE':
        return await syncUpdateProfile(action.data);
      case 'SUBMIT_REVIEW':
        return await syncSubmitReview(action.data);
      case 'SAVE_PROPERTY':
        return await syncSaveProperty(action.data);
      default:
        throw new Error(`Unknown action type: ${action.type}`);
    }
  }, []);

  // Manual sync trigger
  const triggerSync = useCallback(() => {
    if (state.isConnected) {
      processSyncQueue();
    } else {
      dispatch({ type: 'SET_SYNC_STATE', payload: SYNC_STATES.OFFLINE });
    }
  }, [state.isConnected, processSyncQueue]);

  // Clear all cache
  const clearCache = useCallback(async () => {
    try {
      await AsyncStorage.clear();
      dispatch({ type: 'UPDATE_CACHE_SIZE', payload: 0 });
      dispatch({ type: 'CLEAR_PENDING_ACTIONS' });
      return true;
    } catch (error) {
      console.error('Error clearing cache:', error);
      return false;
    }
  }, []);

  // Get offline statistics
  const getOfflineStats = useCallback(() => {
    return {
      isConnected: state.isConnected,
      pendingActions: state.pendingActions.length,
      cacheSize: state.cacheSize,
      lastSyncTime: state.lastSyncTime,
      syncState: state.syncState,
    };
  }, [state]);

  const value = {
    ...state,
    cacheData,
    getCachedData,
    clearExpiredCache,
    addPendingAction,
    removePendingAction,
    triggerSync,
    clearCache,
    getOfflineStats,
    getCacheSize,
  };

  return (
    <OfflineContext.Provider value={value}>
      {children}
    </OfflineContext.Provider>
  );
};

// =============================================================================
// USE OFFLINE HOOK
// =============================================================================
export const useOffline = () => {
  const context = useContext(OfflineContext);
  if (!context) {
    throw new Error('useOffline must be used within an OfflineProvider');
  }
  return context;
};

// =============================================================================
// OFFLINE AWARE COMPONENT HOC
// =============================================================================
export const withOfflineAwareness = (Component) => {
  return function OfflineAwareComponent(props) {
    const { isConnected, syncState, pendingActions } = useOffline();
    
    return (
      <Component
        {...props}
        isConnected={isConnected}
        syncState={syncState}
        pendingActions={pendingActions}
      />
    );
  };
};

// =============================================================================
// OFFLINE INDICATOR COMPONENT
// =============================================================================
export const OfflineIndicator = ({ style }) => {
  const { isConnected, syncState, pendingActions, triggerSync } = useOffline();
  
  if (isConnected && syncState !== SYNC_STATES.SYNCING) {
    return null;
  }
  
  const getStatusColor = () => {
    if (!isConnected) return Colors.error;
    if (syncState === SYNC_STATES.ERROR) return Colors.warning;
    if (syncState === SYNC_STATES.SYNCING) return Colors.info;
    return Colors.success;
  };
  
  const getStatusText = () => {
    if (!isConnected) return 'Offline';
    if (syncState === SYNC_STATES.ERROR) return 'Sync Error';
    if (syncState === SYNC_STATES.SYNCING) return 'Syncing...';
    return 'Online';
  };
  
  return (
    <View style={[styles.offlineIndicator, { backgroundColor: getStatusColor() }, style]}>
      <Text style={styles.offlineIndicatorText}>
        {getStatusText()}
        {pendingActions.length > 0 && ` (${pendingActions.length} pending)`}
      </Text>
      {!isConnected && (
        <TouchableOpacity style={styles.retryButton} onPress={triggerSync}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

// =============================================================================
// SYNC ACTION EXAMPLES
// =============================================================================
const syncCreateBooking = async (bookingData) => {
  // Implementation would depend on your API
  console.log('Syncing booking creation:', bookingData);
  // await api.createBooking(bookingData);
  return true;
};

const syncUpdateProfile = async (profileData) => {
  console.log('Syncing profile update:', profileData);
  // await api.updateProfile(profileData);
  return true;
};

const syncSubmitReview = async (reviewData) => {
  console.log('Syncing review submission:', reviewData);
  // await api.submitReview(reviewData);
  return true;
};

const syncSaveProperty = async (propertyData) => {
  console.log('Syncing property save:', propertyData);
  // await api.saveProperty(propertyData);
  return true;
};

// =============================================================================
// OFFLINE DATA MANAGER
// =============================================================================
export class OfflineDataManager {
  constructor() {
    this.cachePrefix = 'offline_';
    this.defaultExpiration = 60; // minutes
  }
  
  // Cache API response
  async cacheApiResponse(endpoint, data, expirationMinutes = this.defaultExpiration) {
    const key = `${this.cachePrefix}api_${endpoint}`;
    return await AsyncStorage.setItem(key, JSON.stringify({
      data,
      timestamp: Date.now(),
      expiration: Date.now() + (expirationMinutes * 60 * 1000),
    }));
  }
  
  // Get cached API response
  async getCachedApiResponse(endpoint) {
    const key = `${this.cachePrefix}api_${endpoint}`;
    const cached = await AsyncStorage.getItem(key);
    
    if (!cached) return null;
    
    const parsed = JSON.parse(cached);
    if (Date.now() > parsed.expiration) {
      await AsyncStorage.removeItem(key);
      return null;
    }
    
    return parsed.data;
  }
  
  // Cache user preferences
  async cacheUserPreferences(preferences) {
    const key = `${this.cachePrefix}user_preferences`;
    return await AsyncStorage.setItem(key, JSON.stringify(preferences));
  }
  
  // Get user preferences
  async getUserPreferences() {
    const key = `${this.cachePrefix}user_preferences`;
    const cached = await AsyncStorage.getItem(key);
    return cached ? JSON.parse(cached) : null;
  }
  
  // Cache search results
  async cacheSearchResults(query, results, expirationMinutes = 30) {
    const key = `${this.cachePrefix}search_${encodeURIComponent(query)}`;
    return await AsyncStorage.setItem(key, JSON.stringify({
      results,
      timestamp: Date.now(),
      expiration: Date.now() + (expirationMinutes * 60 * 1000),
    }));
  }
  
  // Get cached search results
  async getCachedSearchResults(query) {
    const key = `${this.cachePrefix}search_${encodeURIComponent(query)}`;
    const cached = await AsyncStorage.getItem(key);
    
    if (!cached) return null;
    
    const parsed = JSON.parse(cached);
    if (Date.now() > parsed.expiration) {
      await AsyncStorage.removeItem(key);
      return null;
    }
    
    return parsed.results;
  }
  
  // Clear all offline data
  async clearAllOfflineData() {
    const keys = await AsyncStorage.getAllKeys();
    const offlineKeys = keys.filter(key => key.startsWith(this.cachePrefix));
    
    for (const key of offlineKeys) {
      await AsyncStorage.removeItem(key);
    }
    
    return offlineKeys.length;
  }
}

// =============================================================================
// STYLES
// =============================================================================
const styles = StyleSheet.create({
  offlineIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
    minHeight: 40,
  },
  offlineIndicatorText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  retryButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  retryButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
});

export default OfflineProvider;
