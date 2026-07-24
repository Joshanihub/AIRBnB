/**
 * Enhanced Navigation System - World-Class Mobile UX
 * Smooth transitions, gesture navigation, and accessibility
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  NavigationContainer, 
  useNavigationBuilder, 
  StackRouter,
  DefaultTransitionPresets,
  createStackNavigator,
  createBottomTabNavigator,
  createMaterialTopTabNavigator
} from '@react-navigation/native';
import { 
  createNativeStackNavigator,
  NativeStackView,
  NativeStackNavigationOptions
} from '@react-navigation/native-stack';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { 
  BottomTabBarOptions,
  BottomTabNavigationOptions,
  BottomTabBarProps
} from '@react-navigation/bottom-tabs';
import { Platform, TouchableOpacity, View, Text, Animated } from 'react-native';
import { 
  Home, 
  Search, 
  Calendar, 
  Heart, 
  User, 
  MapPin,
  Star,
  Settings,
  Menu,
  ChevronLeft,
  Bell,
  Filter,
  Plus
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { useTheme } from '../theme/useTheme';
import { useAnimation } from '../hooks/useAnimation';
import { designTokens } from '../theme/design-tokens';import { Colors } from '../constants/colors';


const { colors, spacing, borderRadius, typography, animation } = designTokens;

// =============================================================================
// ANIMATED TAB BAR COMPONENT
// =============================================================================
function AnimatedTabBar({ state, descriptors, navigation }) {
  const { theme } = useTheme();
  const [tabBarHeight] = useState(new Animated.Value(60));
  const insets = useSafeAreaInsets();

  const focusedOptions = {
    transform: [{ scale: 1.1 }],
  };

  const normalOptions = {
    transform: [{ scale: 1 }],
  };

  return (
    <Animated.View 
      style={[
        styles.tabBarContainer,
        {
          height: Animated.add(tabBarHeight, insets.bottom),
          backgroundColor: theme.colors.background.dark,
          borderTopColor: theme.colors.border.dark,
        }
      ]}
    >
      <BlurView 
        style={styles.blurContainer}
        blurType="light"
        blurAmount={20}
        reducedTransparencyFallbackColor={theme.colors.background.dark}
      >
        <View style={styles.tabBarContent}>
          {state.routes.map((route, index) => {
            const { options } = descriptors[route.key];
            const isFocused = state.index === index;
            const label = options.tabBarLabel !== undefined 
              ? options.tabBarLabel 
              : options.title !== undefined 
              ? options.title 
              : route.name;

            const onPress = () => {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });

              if (!isFocused && !event.defaultPrevented) {
                navigation.navigate(route.name);
              }
            };

            return (
              <TouchableOpacity
                key={route.key}
                style={styles.tabItem}
                onPress={onPress}
                activeOpacity={0.7}
                accessibilityRole="tab"
                accessibilityState={{ selected: isFocused }}
                accessibilityLabel={`${label} tab`}
              >
                <Animated.View style={isFocused ? focusedOptions : normalOptions}>
                  {options.tabBarIcon?.({ focused: isFocused, color: isFocused ? theme.colors.primary[500] : theme.colors.text.secondary, size: 24 })}
                  <Text style={[
                    styles.tabLabel,
                    { 
                      color: isFocused ? theme.colors.primary[500] : theme.colors.text.secondary,
                      fontFamily: theme.typography.fontFamily.sans[0]
                    }
                  ]}>
                    {label}
                  </Text>
                </Animated.View>
              </TouchableOpacity>
            );
          })}
        </View>
      </BlurView>
    </Animated.View>
  );
}

// =============================================================================
// CUSTOM HEADER COMPONENT
// =============================================================================
function CustomHeader({ navigation, route, options, back }) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { animateValue } = useAnimation();

  const headerOpacity = animateValue(0, 1, animation.duration.normal);

  return (
    <Animated.View 
      style={[
        styles.headerContainer,
        {
          backgroundColor: headerOpacity.interpolate({
            inputRange: [0, 1],
            outputRange: ['transparent', theme.colors.background.dark],
          }),
          paddingTop: insets.top,
        }
      ]}
    >
      <View style={styles.headerContent}>
        {back && (
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <ChevronLeft 
              color={theme.colors.text.primary} 
              size={24} 
            />
          </TouchableOpacity>
        )}
        
        <Text 
          style={[
            styles.headerTitle,
            { 
              color: theme.colors.text.primary,
              fontFamily: theme.typography.fontFamily.sans[0]
            }
          ]}
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {options.headerTitle || route.name}
        </Text>

        <View style={styles.headerActions}>
          {options.showSearch && (
            <TouchableOpacity
              style={styles.headerButton}
              onPress={() => navigation.navigate('Search')}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Search"
            >
              <Search color={theme.colors.text.primary} size={24} />
            </TouchableOpacity>
          )}
          
          {options.showFilter && (
            <TouchableOpacity
              style={styles.headerButton}
              onPress={options.onFilterPress}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Filter"
            >
              <Filter color={theme.colors.text.primary} size={24} />
            </TouchableOpacity>
          )}
          
          {options.showNotifications && (
            <TouchableOpacity
              style={styles.headerButton}
              onPress={() => navigation.navigate('Notifications')}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Notifications"
            >
              <Bell color={theme.colors.text.primary} size={24} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </Animated.View>
  );
}

// =============================================================================
// ENHANCED STACK NAVIGATOR
// =============================================================================
const EnhancedStack = createNativeStackNavigator();

function createEnhancedStack(name, component, options = {}) {
  return (
    <EnhancedStack.Screen
      name={name}
      component={component}
      options={{
        header: (props) => <CustomHeader {...props} {...options} />,
        headerShown: true,
        headerTransparent: false,
        headerShadowVisible: false,
        headerStyle: {
          backgroundColor: 'transparent',
        },
        gestureEnabled: true,
        gestureDirection: 'horizontal',
        transitionSpec: {
          open: DefaultTransitionPresets.Modal.slideFromRightIOS.config,
          close: DefaultTransitionPresets.Modal.slideFromRightIOS.config,
        },
        ...options,
      }}
    />
  );
}

// =============================================================================
// BOTTOM TAB NAVIGATOR
// =============================================================================
const Tab = createBottomTabNavigator();

function TabNavigator() {
  const { theme } = useTheme();

  return (
    <Tab.Navigator
      tabBar={AnimatedTabBar}
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          const iconColor = focused ? theme.colors.primary[500] : theme.colors.text.secondary;
          const iconSize = focused ? 26 : 24;
          
          switch (route.name) {
            case 'Home':
              return <Home color={iconColor} size={iconSize} />;
            case 'Explore':
              return <Search color={iconColor} size={iconSize} />;
            case 'Bookings':
              return <Calendar color={iconColor} size={iconSize} />;
            case 'Saved':
              return <Heart color={iconColor} size={iconSize} />;
            case 'Profile':
              return <User color={iconColor} size={iconSize} />;
            default:
              return <Home color={iconColor} size={iconSize} />;
          }
        },
        tabBarActiveTintColor: theme.colors.primary[500],
        tabBarInactiveTintColor: theme.colors.text.secondary,
        tabBarShowLabel: true,
        tabBarLabelStyle: {
          fontFamily: theme.typography.fontFamily.sans[0],
          fontSize: typography.fontSize.xs,
          fontWeight: typography.fontWeight.semibold,
          marginTop: spacing[0.5],
        },
        tabBarStyle: {
          backgroundColor: theme.colors.background.dark,
          borderTopColor: theme.colors.border.dark,
          borderTopWidth: 1,
          height: 60,
          paddingBottom: 0,
          elevation: 8,
          shadowColor: Colors.black,
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
        },
      })}
    >
      <Tab.Screen 
        name="Home" 
        component={require('../screens/EnhancedHomeScreen').default}
        options={{ 
          tabBarLabel: 'Home',
          headerTitle: 'Discover',
          showSearch: true,
        }}
      />
      <Tab.Screen 
        name="Explore" 
        component={require('../screens/ExploreScreen').default}
        options={{ 
          tabBarLabel: 'Explore',
          headerTitle: 'Explore',
          showSearch: true,
          showFilter: true,
        }}
      />
      <Tab.Screen 
        name="Bookings" 
        component={require('../screens/MyBookingsScreen').default}
        options={{ 
          tabBarLabel: 'Bookings',
          headerTitle: 'My Trips',
        }}
      />
      <Tab.Screen 
        name="Saved" 
        component={require('../screens/SavedScreen').default}
        options={{ 
          tabBarLabel: 'Saved',
          headerTitle: 'Saved Places',
        }}
      />
      <Tab.Screen 
        name="Profile" 
        component={require('../screens/ProfileScreen').default}
        options={{ 
          tabBarLabel: 'Profile',
          headerTitle: 'Profile',
          showNotifications: true,
        }}
      />
    </Tab.Navigator>
  );
}

// =============================================================================
// ROOT NAVIGATOR WITH GESTURES
// =============================================================================
const RootStack = createStackNavigator();

function RootNavigator() {
  const { theme } = useTheme();

  return (
    <RootStack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: {
          backgroundColor: theme.colors.background.primary,
        },
        cardOverlayEnabled: true,
        gestureEnabled: true,
        gestureDirection: 'horizontal',
        transitionSpec: {
          open: DefaultTransitionPresets.Modal.slideFromRightIOS.config,
          close: DefaultTransitionPresets.Modal.slideFromRightIOS.config,
        },
      }}
    >
      <RootStack.Screen name="MainTabs" component={TabNavigator} />
      
      {/* Detail Screens */}
      <RootStack.Screen 
        name="RoomDetails" 
        component={require('../screens/RoomDetailsScreen').default}
        options={{
          headerShown: true,
          headerTitle: 'Property Details',
          back: true,
          headerTransparent: true,
        }}
      />
      <RootStack.Screen 
        name="ExperienceDetails" 
        component={require('../screens/ExperienceDetailsScreen').default}
        options={{
          headerShown: true,
          headerTitle: 'Experience Details',
          back: true,
          headerTransparent: true,
        }}
      />
      <RootStack.Screen 
        name="Checkout" 
        component={require('../screens/CheckoutScreen').default}
        options={{
          headerShown: true,
          headerTitle: 'Checkout',
          back: true,
        }}
      />
      <RootStack.Screen 
        name="BookingDetails" 
        component={require('../screens/BookingDetailsScreen').default}
        options={{
          headerShown: true,
          headerTitle: 'Booking Details',
          back: true,
        }}
      />
      
      {/* Modal Screens */}
      <RootStack.Screen 
        name="Search" 
        component={require('../screens/SearchScreen').default}
        options={{
          headerShown: true,
          headerTitle: 'Search',
          back: true,
          presentation: 'modal',
        }}
      />
      <RootStack.Screen 
        name="Filter" 
        component={require('../screens/FilterScreen').default}
        options={{
          headerShown: true,
          headerTitle: 'Filters',
          back: true,
          presentation: 'modal',
        }}
      />
      <RootStack.Screen 
        name="Notifications" 
        component={require('../screens/NotificationsScreen').default}
        options={{
          headerShown: true,
          headerTitle: 'Notifications',
          back: true,
          presentation: 'modal',
        }}
      />
    </RootStack.Navigator>
  );
}

// =============================================================================
// NAVIGATION PROVIDER
// =============================================================================
const NavigationContext = createContext();

export function useAppNavigation() {
  const context = useContext(NavigationContext);
  if (!context) {
    throw new Error('useAppNavigation must be used within NavigationProvider');
  }
  return context;
}

export function NavigationProvider({ children }) {
  const { theme } = useTheme();
  const [isReady, setIsReady] = useState(true);

  if (!isReady) {
    return null;
  }

  return (
    <NavigationContext.Provider value={{}}>
      <NavigationContainer
        theme={{
          colors: {
            background: theme.colors.background.primary,
            card: theme.colors.background.secondary,
            text: theme.colors.text.primary,
            border: theme.colors.border.primary,
            notification: theme.colors.primary[500],
            primary: theme.colors.primary[500],
          },
          dark: true,
        }}
        linking={{
          prefixes: ['bnb://', 'https://bnb.app'],
          config: {
            screens: {
              Home: '',
              Explore: 'explore',
              Bookings: 'bookings',
              Saved: 'saved',
              Profile: 'profile',
              RoomDetails: 'property/:id',
              ExperienceDetails: 'experience/:id',
              Checkout: 'checkout/:id',
            },
          },
        }}
        fallback={<LoadingScreen />}
      >
        <RootNavigator />
      </NavigationContainer>
    </NavigationContext.Provider>
  );
}

// =============================================================================
// LOADING SCREEN
// =============================================================================
function LoadingScreen() {
  const { theme } = useTheme();
  
  return (
    <View style={[styles.loadingContainer, { backgroundColor: theme.colors.background.primary }]}>
      <Text style={[styles.loadingText, { color: theme.colors.text.secondary }]}>
        Loading...
      </Text>
    </View>
  );
}

// =============================================================================
// STYLES
// =============================================================================
const styles = {
  tabBarContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopWidth: 1,
    elevation: 8,
  },
  blurContainer: {
    flex: 1,
  },
  tabBarContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    flex: 1,
    paddingHorizontal: spacing[2],
    paddingTop: spacing[2],
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing[2],
    minHeight: 60,
  },
  tabLabel: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
    marginTop: spacing[0.5],
    textAlign: 'center',
  },
  headerContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    borderBottomWidth: 1,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    minHeight: 60,
  },
  headerButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: borderRadius.full,
  },
  headerTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
    flex: 1,
    textAlign: 'center',
    marginHorizontal: spacing[4],
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
  },
};

const enhancedNavigation = {
  NavigationProvider,
  useAppNavigation,
  CustomHeader,
  AnimatedTabBar,
  createEnhancedStack,
  navigationStyles,
};

export default enhancedNavigation;
