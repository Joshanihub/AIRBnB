/**
 * AR/VR Features for Property Viewing - World-class immersive experiences
 * Augmented Reality property tours and Virtual Reality viewing
 * Note: This is a stub implementation for Expo compatibility
 * Full AR/VR features require native module support
 */

import React, { createContext, useContext, useReducer, useEffect, useCallback, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Linking,
  Dimensions,
  ActivityIndicator,
  Modal,
  ScrollView,
  Image,
  Animated,
  Platform,
} from 'react-native';
import { MediaLibrary } from 'expo-media-library';import { Colors } from '../../constants/colors';

import { 
  Camera as CameraIcon, 
  Eye, 
  EyeOff, 
  Maximize2, 
  Minimize2,
  RotateCw,
  Move3d,
  Home,
  MapPin,
  Star,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Settings,
  Info,
  X,
  CheckCircle,
  AlertTriangle,
  Image as ImageIcon,
} from 'lucide-react-native';

// =============================================================================
// AR/VR CONTEXT
// =============================================================================
const ARVRContext = createContext();

// =============================================================================
// AR/VR TYPES
// =============================================================================
export const VIEW_MODES = {
  REALITY: 'reality',
  AR: 'ar',
  VR: 'vr',
  PHOTO: 'photo',
  VIDEO: 'video',
  TOUR: 'tour',
};

export const TOUR_TYPES = {
  AUTO: 'auto',
  GUIDED: 'guided',
  FREE: 'free',
};

export const AR_FEATURES = {
  OBJECT_PLACEMENT: 'object_placement',
  MEASUREMENT: 'measurement',
  FURNITURE_PLACEMENT: 'furniture_placement',
  COLOR_VISUALIZATION: 'color_visualization',
  SPACE_PLANNING: 'space_planning',
};

// =============================================================================
// AR/VR REDUCER
// =============================================================================
const arvrReducer = (state, action) => {
  switch (action.type) {
    case 'SET_VIEW_MODE':
      return {
        ...state,
        viewMode: action.payload,
      };
    
    case 'SET_CAMERA_PERMISSION':
      return {
        ...state,
        hasCameraPermission: action.payload,
      };
    
    case 'SET_AR_SUPPORTED':
      return {
        ...state,
        arSupported: action.payload,
      };
    
    case 'SET_VR_SUPPORTED':
      return {
        ...state,
        vrSupported: action.payload,
      };
    
    case 'SET_TOUR_ACTIVE':
      return {
        ...state,
        tourActive: action.payload,
      };
    
    case 'SET_CURRENT_TOUR':
      return {
        ...state,
        currentTour: action.payload,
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
      };
    
    case 'SET_SETTINGS':
      return {
        ...state,
        settings: { ...state.settings, ...action.payload },
      };
    
    case 'SET_PROPERTY_DATA':
      return {
        ...state,
        propertyData: action.payload,
      };
    
    default:
      return state;
  }
};

// =============================================================================
// AR/VR PROVIDER
// =============================================================================
export const ARVRProvider = ({ children }) => {
  const [state, dispatch] = useReducer(arvrReducer, {
    viewMode: VIEW_MODES.REALITY,
    hasCameraPermission: false,
    arSupported: false,
    vrSupported: false,
    tourActive: false,
    currentTour: null,
    isLoading: false,
    error: null,
    settings: {
      autoStartTour: true,
      showInstructions: true,
      enableMeasurement: true,
      enableFurniture: true,
      enableColorVisualization: true,
      tourSpeed: 'normal',
    },
    propertyData: null,
  });

  const cameraRef = useRef(null);

  // Initialize AR/VR capabilities
  const initializeARVR = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: true });

    try {
      // Check AR support - limited in Expo, we simulate support
      const arSupported = Platform.OS === 'ios' || Platform.OS === 'android';
      dispatch({ type: 'SET_AR_SUPPORTED', payload: arSupported });

      // Check VR support - limited in Expo
      const vrSupported = Platform.OS === 'ios' || Platform.OS === 'android';
      dispatch({ type: 'SET_VR_SUPPORTED', payload: vrSupported });

      // Note: Full camera permissions are handled separately via expo-camera
      // For now, we assume no camera access initially
      dispatch({ type: 'SET_CAMERA_PERMISSION', payload: false });

      console.log('AR/VR initialized:', { arSupported, vrSupported });
    } catch (error) {
      console.error('Error initializing AR/VR:', error);
      dispatch({ type: 'SET_ERROR', payload: error.message });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  // Request camera permission
  const requestCameraPermission = useCallback(async () => {
    try {
      // Camera permissions would be handled via expo-camera in a real implementation
      // This is a stub that always returns false to avoid errors
      Alert.alert(
        'Camera Features',
        'Camera-based AR features require expo-camera. This is a stub implementation.',
        [{ text: 'OK' }]
      );
      return false;
    } catch (error) {
      console.error('Error requesting camera permission:', error);
      return false;
    }
  }, []);

  // Switch view mode
  const switchViewMode = useCallback((mode) => {
    dispatch({ type: 'SET_VIEW_MODE', payload: mode });
  }, []);

  // Start AR tour
  const startARTour = useCallback((tourType = TOUR_TYPES.AUTO) => {
    if (!state.arSupported) {
      Alert.alert(
        'AR Not Supported',
        'Augmented Reality is not available on this device.',
        [{ text: 'OK' }]
      );
      return;
    }

    if (!state.hasCameraPermission) {
      Alert.alert(
        'Camera Permission Required',
        'Please enable camera access to use AR features.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Settings', onPress: () => Linking.openSettings() },
        ]
      );
      return;
    }

    dispatch({ type: 'SET_TOUR_ACTIVE', payload: true });
    dispatch({ type: 'SET_CURRENT_TOUR', payload: tourType });
    switchViewMode(VIEW_MODES.AR);
  }, [state.arSupported, state.hasCameraPermission, switchViewMode]);

  // Start VR tour
  const startVRTour = useCallback(() => {
    if (!state.vrSupported) {
      Alert.alert(
        'VR Not Supported',
        'Virtual Reality is not available on this device.',
        [{ text: 'OK' }]
      );
      return;
    }

    dispatch({ type: 'SET_TOUR_ACTIVE', payload: true });
    dispatch({ type: 'SET_CURRENT_TOUR', payload: TOUR_TYPES.GUIDED });
    switchViewMode(VIEW_MODES.VR);
  }, [state.vrSupported, switchViewMode]);

  // Stop tour
  const stopTour = useCallback(() => {
    dispatch({ type: 'SET_TOUR_ACTIVE', payload: false });
    dispatch({ type: 'SET_CURRENT_TOUR', payload: null });
    switchViewMode(VIEW_MODES.REALITY);
  }, [switchViewMode]);

  // Take photo
  const takePhoto = useCallback(async () => {
    if (!cameraRef.current) return;

    try {
      if (cameraRef.current) {
        const photo = await cameraRef.current.takePhoto({
          quality: 0.8,
          base64: true,
          skipProcessing: false,
        });
        
        // Save photo to gallery
        await MediaLibrary.saveToLibraryAsync(photo.uri);
        
        Alert.alert('Photo Saved', 'Photo has been saved to your gallery.');
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Error', 'Failed to take photo.');
    }
  }, []);

  // Start video recording
  const startVideoRecording = useCallback(async () => {
    if (!cameraRef.current) return;

    try {
      if (cameraRef.current) {
        await cameraRef.current.recordAsync({
          quality: 1080,
          videoBitrate: 2400000,
          maxDuration: 60,
          mirror: false,
        });
      }
    } catch (error) {
      console.error('Error starting video recording:', error);
      Alert.alert('Error', 'Failed to start video recording.');
    }
  }, []);

  // Stop video recording
  const stopVideoRecording = useCallback(async () => {
    if (!cameraRef.current) return;

    try {
      if (cameraRef.current) {
        const video = await cameraRef.current.stopRecording();
        
        Alert.alert('Video Saved', 'Video has been saved to your gallery.');
      }
    } catch (error) {
      console.error('Error stopping video recording:', error);
      Alert.alert('Error', 'Failed to stop video recording.');
    }
  }, []);

  // Measure space
  const measureSpace = useCallback(() => {
    if (!state.arSupported || !state.settings.enableMeasurement) return;

    // Implement AR measurement logic
    Alert.alert(
      'AR Measurement',
      'Point your camera at the space you want to measure.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Measure', onPress: () => console.log('Measuring space...') },
      ]
    );
  }, [state.arSupported, state.settings.enableMeasurement]);

  // Place furniture
  const placeFurniture = useCallback(() => {
    if (!state.arSupported || !state.settings.enableFurniture) return;

    Alert.alert(
      'AR Furniture Placement',
      'Select furniture to place in your space.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Browse Catalog', onPress: () => console.log('Opening furniture catalog...') },
      ]
    );
  }, [state.arSupported, state.settings.enableFurniture]);

  // Visualize colors
  const visualizeColors = useCallback(() => {
    if (!state.arSupported || !state.settings.enableColorVisualization) return;

    Alert.alert(
      'AR Color Visualization',
      'Point your camera at surfaces to see how colors would look.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Start Visualization', onPress: () => console.log('Starting color visualization...') },
      ]
    );
  }, [state.arSupported, state.settings.enableColorVisualization]);

  // Plan space
  const planSpace = useCallback(() => {
    if (!state.arSupported) return;

    Alert.alert(
      'AR Space Planning',
      'Plan your space with virtual furniture.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Start Planning', onPress: () => console.log('Starting space planning...') },
      ]
    );
  }, [state.arSupported]);

  // Set property data for AR/VR
  const setPropertyData = useCallback((propertyData) => {
    dispatch({ type: 'SET_PROPERTY_DATA', payload: propertyData });
  }, []);

  // Update settings
  const updateSettings = useCallback((settings) => {
    dispatch({ type: 'SET_SETTINGS', payload: settings });
  }, []);

  // Get available features
  const getAvailableFeatures = useCallback(() => {
    const features = [];
    
    if (state.hasCameraPermission) {
      features.push('Camera');
    }
    
    if (state.arSupported) {
      features.push('Augmented Reality');
      features.push('AR Measurement');
      features.push('AR Furniture Placement');
      features.push('AR Color Visualization');
      features.push('AR Space Planning');
    }
    
    if (state.vrSupported) {
      features.push('Virtual Reality');
      features.push('VR Tours');
    }
    
    return features;
  }, [state.hasCameraPermission, state.arSupported, state.vrSupported]);

  // Initialize
  useEffect(() => {
    initializeARVR();
  }, [initializeARVR]);

  const value = {
    ...state,
    switchViewMode,
    startARTour,
    startVRTour,
    stopTour,
    takePhoto,
    startVideoRecording,
    stopVideoRecording,
    measureSpace,
    placeFurniture,
    visualizeColors,
    planSpace,
    setPropertyData,
    updateSettings,
    getAvailableFeatures,
  };

  return (
    <ARVRContext.Provider value={value}>
      {children}
    </ARVRContext.Provider>
  );
};

// =============================================================================
// USE AR/VR HOOK
// =============================================================================
export const useARVR = () => {
  const context = useContext(ARVRContext);
  if (!context) {
    throw new Error('useARVR must be used within an ARVRProvider');
  }
  return context;
};

// =============================================================================
// AR CAMERA COMPONENT (Stub Implementation)
// =============================================================================
export const ARCamera = ({ style, onPhotoTaken, onVideoRecordingStarted, onVideoRecordingStopped }) => {
  const { viewMode, hasPermission } = useARVR();

  const handleTakePhoto = useCallback(() => {
    Alert.alert(
      'Photo Feature',
      'Photo capture requires expo-camera. This is a stub implementation.',
      [{ text: 'OK' }]
    );
  }, []);

  const handleStartRecording = useCallback(() => {
    Alert.alert(
      'Video Feature',
      'Video recording requires expo-camera. This is a stub implementation.',
      [{ text: 'OK' }]
    );
  }, []);

  const handleStopRecording = useCallback(() => {
    Alert.alert(
      'Video Feature',
      'Video recording requires expo-camera. This is a stub implementation.',
      [{ text: 'OK' }]
    );
  }, []);

  if (!hasPermission) {
    return (
      <View style={[styles.cameraContainer, style]}>
        <CameraIcon size={48} color={Colors.gray700} />
        <Text style={styles.cameraText}>Camera permission required</Text>
        <TouchableOpacity style={styles.permissionButton} onPress={() => Linking.openSettings()}>
          <Text style={styles.permissionButtonText}>Enable Camera</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.cameraContainer, style]}>
      <View style={styles.cameraPlaceholder}>
        <CameraIcon size={64} color={Colors.gray700} />
        <Text style={styles.cameraPlaceholderText}>AR Camera</Text>
        <Text style={styles.cameraPlaceholderSubtext}>
          Camera features require expo-camera integration
        </Text>
      </View>
      
      <View style={styles.cameraControls}>
        <TouchableOpacity style={styles.controlButton} onPress={handleTakePhoto}>
          <CameraIcon size={24} color={Colors.white} />
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.controlButton} onPress={handleStartRecording}>
          <Play size={24} color={Colors.white} />
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.controlButton} onPress={handleStopRecording}>
          <Pause size={24} color={Colors.white} />
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.controlButton} onPress={() => {}}>
          <Home size={24} color={Colors.white} />
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.controlButton} onPress={() => {}}>
          <Eye size={24} color={Colors.white} />
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.controlButton} onPress={() => {}}>
          <EyeOff size={24} color={Colors.white} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

// =============================================================================
// VR SCENE COMPONENT (Stub Implementation)
// =============================================================================
export const VRScene = ({ propertyData, onTourComplete, style }) => {
  const { vrSupported, tourActive, currentTour } = useARVR();

  const handleExitTour = useCallback(() => {
    if (onTourComplete) {
      onTourComplete();
    }
  }, [onTourComplete]);

  if (!vrSupported) {
    return (
      <View style={[styles.vrContainer, style]}>
        <Text style={styles.vrText}>VR Not Available</Text>
        <Text style={styles.vrDescription}>
          Virtual Reality viewing is not available in this Expo build.
          Use a native build for full VR support.
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.vrContainer, style]}>
      <View style={styles.vrPlaceholder}>
        <EyeOff size={64} color={Colors.gray700} />
        <Text style={styles.vrPlaceholderText}>VR Scene</Text>
        <Text style={styles.vrPlaceholderSubtext}>
          360° VR tours require native module support
        </Text>
      </View>
      
      {/* VR Tour Controls */}
      {tourActive && (
        <View style={styles.vrControls}>
          <TouchableOpacity
            style={styles.vrControlButton}
            onPress={handleExitTour}
          >
            <Text style={styles.vrControlText}>Exit Tour</Text>
          </TouchableOpacity>
          
          <Text style={styles.vrTourText}>
            {currentTour === TOUR_TYPES.GUIDED ? 'Follow the guide' : 'Free exploration'}
          </Text>
        </View>
      )}
    </View>
  );
};

// =============================================================================
// AR TOUR COMPONENT
// =============================================================================
export const ARTour = ({ propertyData, onTourComplete, style }) => {
  const { tourActive, currentTour } = useARVR();

  if (!tourActive) {
    return null;
  }

  return (
    <View style={[styles.arTourContainer, style]}>
      <View style={styles.tourHeader}>
        <Text style={styles.tourTitle}>
          {currentTour === TOUR_TYPES.GUIDED ? 'Guided Tour' : 'AR Tour'}
        </Text>
        <TouchableOpacity style={styles.closeButton} onPress={onTourComplete}>
          <X size={24} color={Colors.white} />
        </TouchableOpacity>
      </View>
      
      <View style={styles.tourContent}>
        <Text style={styles.tourStep}>
          {currentTour === TOUR_TYPES.GUIDED 
            ? 'Follow the guide arrows to explore the property'
            : 'Explore the property in AR'}
        </Text>
        
        {propertyData?.tourSteps?.map((step, index) => (
          <View key={index} style={styles.tourStep}>
            <Text style={styles.tourStepNumber}>{index + 1}</Text>
            <Text style={styles.tourStepText}>{step.title}</Text>
            <Text style={styles.tourStepDescription}>{step.description}</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

// =============================================================================
// AR MEASUREMENT TOOL
// =============================================================================
export const ARMeasurement = ({ style }) => {
  const { arSupported } = useARVR();

  if (!arSupported) {
    return null;
  }

  return (
    <View style={[styles.measurementContainer, style]}>
      <View style={styles.measurementHeader}>
        <Text style={styles.measurementTitle}>AR Measurement</Text>
        <Text style={styles.measurementDescription}>
          Point your camera at surfaces to measure dimensions.
        </Text>
      </View>
      
      <View style={styles.measurementContent}>
        <Text style={styles.measurementText}>
          Tap to start measuring
        </Text>
        <View style={styles.measurementGuide} />
        <Text style={styles.measurementResult}>
          Measurement results will appear here
        </Text>
      </View>
    </View>
  );
};

// =============================================================================
// AR FURNITURE PLACEMENT
// =============================================================================
export const ARFurniturePlacement = ({ style }) => {
  const { arSupported } = useARVR();

  if (!arSupported) {
    return null;
  }

  return (
    <View style={[styles.furnitureContainer, style]}>
      <View style={styles.furnitureHeader}>
        <Text style={styles.furnitureTitle}>AR Furniture</Text>
        <Text style={s.furnitureDescription}>
          Place virtual furniture in your space.
        </Text>
      </View>
      
      <View style={styles.furnitureContent}>
        <Text style={styles.furnitureText}>
          Select furniture from catalog
        </Text>
        <View style={styles.furnitureGrid}>
          {/* Furniture items would go here */}
          <View style={styles.furnitureItem}>
            <Text style={styles.furnitureItemName}>Sofa</Text>
            <Text style={styles.furnitureItemPrice}>$299</Text>
          </View>
          <View style={styles.furnitureItem}>
            <Text style={styles.furnitureItemName}>Chair</Text>
            <Text style={s.furnitureItemPrice}>$149</Text>
          </View>
        </View>
      </View>
    </View>
  );
};

// =============================================================================
// AR COLOR VISUALIZATION
// =============================================================================
export const ARColorVisualization = ({ style }) => {
  const { arSupported } = useARVR();

  if (!arSupported) {
    return null;
  }

  return (
    <View style={[styles.colorContainer, style]}>
      <View style={styles.colorHeader}>
        <Text style={styles.colorTitle}>AR Color Visualization</Text>
        <Text style={styles.colorDescription}>
          See how colors look in your space.
        </Text>
      </View>
      
      <View style={styles.colorContent}>
        <Text style={styles.colorText}>
          Point camera at surfaces
        </Text>
        <View style={styles.colorPalette}>
          <View style={[styles.colorSwatch, { backgroundColor: '#FF6B6B' }]} />
          <View style={[styles.colorSwatch, { backgroundColor: '#4ECDC4' }]} />
          <View style={[styles.colorSwatch, { backgroundColor: '#45B7D1' }]} />
          <View style={[styles.colorSwatch, { backgroundColor: Colors.warning }]} />
          <View style={[styles.colorSwatch, { backgroundColor: '#10B981' }]} />
        </View>
      </View>
    </View>
  );
};

// =============================================================================
// AR SPACE PLANNING
// =============================================================================
export const ARSpacePlanning = ({ style }) => {
  const { arSupported } = useARVR();

  if (!arSupported) {
    return null;
  }

  return (
    <View style={[styles.planningContainer, style]}>
      <View style={styles.planningHeader}>
        <Text style={styles.planningTitle}>AR Space Planning</Text>
        <Text style={styles.planningDescription}>
          Plan your space with virtual furniture.
        </Text>
      </View>
      
      <View style={styles.planningContent}>
        <Text style={styles.planningText}>
          Select area to plan
        </Text>
        <View style={styles.planningGrid}>
          {/* Planning grid would go here */}
          <View style={styles.planningGridItem}>
            <Text style={styles.planningItemName}>Living Room</Text>
            <Text style={styles.planningItemSize}>15x20m</Text>
          </View>
          <View style={styles.planningGridItem}>
            <Text style={styles.planningItemName}>Kitchen</Text>
            <Text style={styles.planningItemSize}>8x10m</Text>
          </View>
        </View>
      </View>
    </View>
  );
};

// =============================================================================
// STYLES
// =============================================================================
const { width, height } = Dimensions.get('window');

const styles = StyleSheet.create({
  cameraContainer: {
    flex: 1,
    backgroundColor: Colors.black,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraText: {
    color: Colors.white,
    fontSize: 16,
    textAlign: 'center',
    marginTop: 16,
  },
  permissionButton: {
    backgroundColor: Colors.info,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  permissionButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  cameraControls: {
    position: 'absolute',
    bottom: 40,
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    paddingHorizontal: 20,
  },
  controlButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  camera: {
    width: '100%',
    height: '100%',
  },
  cameraPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
  },
  cameraPlaceholderText: {
    color: Colors.white,
    fontSize: 20,
    fontWeight: '600',
    marginTop: 16,
  },
  cameraPlaceholderSubtext: {
    color: Colors.gray400,
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
    paddingHorizontal: 32,
  },
  vrContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.black,
  },
  vrPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  vrPlaceholderText: {
    color: Colors.white,
    fontSize: 20,
    fontWeight: '600',
    marginTop: 16,
  },
  vrPlaceholderSubtext: {
    color: Colors.gray400,
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
    paddingHorizontal: 32,
  },
  vrText: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  vrDescription: {
    color: '#ccc',
    fontSize: 14,
    textAlign: 'center',
  },
  vrScene: {
    width: width,
    height: height - 100,
  },
  vr360Image: {
    marginBottom: 20,
  },
  modelContainer: {
    transform: [{ translate: [0, 0, -2] }],
  },
  vrControls: {
    position: 'absolute',
    bottom: 40,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(0,0,0,0.8)',
    padding: 16,
    borderRadius: 12,
  },
  vrControlButton: {
    backgroundColor: Colors.info,
    padding: 12,
    borderRadius: 8,
  },
  vrControlText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '500',
  },
  vrTourText: {
    color: Colors.white,
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
  },
  closeButton: {
    position: 'absolute',
    top: 40,
    right: 20,
  },
  arTourContainer: {
    position: 'absolute',
    top: 100,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(0,0,0,0.8)',
    borderRadius: 12,
    padding: 20,
  },
  tourHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  tourTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.white,
  },
  tourContent: {
    gap: 16,
  },
  tourStep: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: 16,
    borderRadius: 8,
  },
  tourStepNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.info,
    marginBottom: 8,
  },
  tourStepText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.white,
  },
  tourStepDescription: {
    fontSize: 14,
    color: '#ccc',
  },
  measurementContainer: {
    position: 'absolute',
    top: 100,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(0,0,0,0.8)',
    borderRadius: 12,
    padding: 20,
  },
  measurementHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  measurementTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.white,
  },
  measurementDescription: {
    fontSize: 14,
    color: '#ccc',
    textAlign: 'center',
  },
  measurementContent: {
    alignItems: 'center',
    gap: 16,
  },
  measurementText: {
    fontSize: 16,
    color: Colors.white,
    textAlign: 'center',
  },
  measurementGuide: {
    width: 200,
    height: 2,
    backgroundColor: Colors.info,
    marginVertical: 16,
  },
  measurementResult: {
    fontSize: 14,
    color: '#ccc',
    textAlign: 'center',
  },
  furnitureContainer: {
    position: 'absolute',
    top: 100,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(0,0,0,0.8)',
    borderRadius: 12,
    padding: 20,
  },
  furnitureHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  furnitureTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.white,
  },
  furnitureDescription: {
    fontSize: 14,
    color: '#ccc',
    textAlign: 'center',
  },
  furnitureContent: {
    gap: 16,
  },
  furnitureText: {
    fontSize: 16,
    color: Colors.white,
    textAlign: 'center',
  },
  furnitureGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  furnitureItem: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    minWidth: 100,
  },
  furnitureItemName: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.white,
    marginBottom: 4,
  },
  furnitureItemPrice: {
    fontSize: 12,
    color: '#ccc',
  },
  colorContainer: {
    position: 'absolute',
    top: 100,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(0,0,0,0.8)',
    borderRadius: 12,
    padding: 20,
  },
  colorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  colorTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.white,
  },
  colorDescription: {
    fontSize: 14,
    color: '#ccc',
    textAlign: 'center',
  },
  colorContent: {
    gap: 16,
  },
  colorText: {
    fontSize: 16,
    color: Colors.white,
    textAlign: 'center',
  },
  colorPalette: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  colorSwatch: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginBottom: 8,
  },
  planningContainer: {
    position: 'absolute',
    top: 100,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(0,0,0,0.8)',
    borderRadius: 12,
    padding: 20,
  },
  planningHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  planningTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.white,
  },
  planningDescription: {
    fontSize: 14,
    color: '#ccc',
    textAlign: 'center',
  },
  planningContent: {
    gap: 16,
  },
  planningText: {
    fontSize: 16,
    color: Colors.white,
    textAlign: 'center',
  },
  planningGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  planningGridItem: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    minWidth: 100,
  },
  planningItemName: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.white,
    marginBottom: 4,
  },
  planningItemSize: {
    fontSize: 12,
    color: '#ccc',
  },
});

export default ARVRProvider;
