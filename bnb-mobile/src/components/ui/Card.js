/**
 * Mira Mobile Card Component
 * Fixed for dark theme compatibility
 */

import React from 'react';import { Colors } from '../../constants/colors';

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ImageBackground,
  Animated,
  Platform,
} from 'react-native';

// Dark theme colors
const COLORS = {
  cream: '#FFFCF2',
  silver: '#CCC5B9', 
  accent: Colors.brand,
  dark: '#252422',
  glass: '#403D39',
  primary: Colors.brand,
  success: Colors.success,
  error: Colors.error,
};

const spacing = { 0: 0, 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 12: 48 };
const borderRadius = { sm: 4, md: 8, lg: 16, xl: 24, '2xl': 32 };
const typography = {
  fontFamily: { sans: 'System' },
  fontSize: { xs: 12, sm: 14, base: 16, lg: 18, xl: 20, '2xl': 24, '3xl': 30 },
  fontWeight: { normal: '400', medium: '500', semibold: '600', bold: '700' },
  lineHeight: { tight: 1.25, normal: 1.5, relaxed: 1.625, loose: 2 }
};

const elevatedShadow = Platform.select({
  web: {
    boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.3)',
  },
  default: {
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});

const Card = ({
  // Content
  title,
  subtitle,
  description,
  image,
  imageSource,
  badge,
  price,
  rating,
  
  // Layout
  variant = 'default',
  size = 'medium',
  imagePosition = 'top',
  
  // Interaction
  onPress,
  onLongPress,
  disabled = false,
  
  // Styling
  style,
  titleStyle,
  subtitleStyle,
  descriptionStyle,
  imageStyle,
  badgeStyle,
  priceStyle,
  ratingStyle,
  
  // Children
  children,
  
  // Accessibility
  accessibilityLabel,
  accessibilityHint,
  accessibilityRole = 'button',
  testID,
  
  // Animation
  animated = true,
  
  ...props
}) => {
  // Animation value
  const [animatedValue] = React.useState(new Animated.Value(1));

  // Handle press animations
  const handlePressIn = () => {
    if (animated && !disabled) {
      Animated.spring(animatedValue, {
        toValue: 0.98,
        useNativeDriver: true,
        tension: 100,
        friction: 8,
      }).start();
    }
  };

  const handlePressOut = () => {
    if (animated && !disabled) {
      Animated.spring(animatedValue, {
        toValue: 1,
        useNativeDriver: true,
        tension: 100,
        friction: 8,
      }).start();
    }
  };

  // Get variant styles - all using dark theme
  const getVariantStyles = () => {
    const variants = {
      default: {
        backgroundColor: 'rgba(64, 61, 57, 0.65)',
        borderColor: 'rgba(204, 197, 185, 0.1)',
        borderWidth: 1,
      },
      elevated: {
        backgroundColor: 'rgba(64, 61, 57, 0.85)',
        borderColor: 'rgba(204, 197, 185, 0.15)',
        borderWidth: 1,
        ...elevatedShadow,
      },
      glass: {
        backgroundColor: 'rgba(64, 61, 57, 0.5)',
        borderColor: 'rgba(204, 197, 185, 0.1)',
        borderWidth: 1,
      },
      outlined: {
        backgroundColor: 'transparent',
        borderColor: 'rgba(204, 197, 185, 0.2)',
        borderWidth: 1,
      },
      dark: {
        backgroundColor: COLORS.dark,
        borderColor: 'rgba(204, 197, 185, 0.1)',
        borderWidth: 1,
      },
    };

    return variants[variant] || variants.default;
  };

  // Get size styles
  const getSizeStyles = () => {
    const sizes = {
      small: {
        padding: spacing[3],
        borderRadius: borderRadius.md,
      },
      medium: {
        padding: spacing[4],
        borderRadius: borderRadius.lg,
      },
      large: {
        padding: spacing[6],
        borderRadius: borderRadius.xl,
      },
    };

    return sizes[size] || sizes.medium;
  };

  // Get image dimensions
  const getImageDimensions = () => {
    const dimensions = {
      small: { height: 120 },
      medium: { height: 200 },
      large: { height: 280 },
    };

    return dimensions[size] || dimensions.medium;
  };

  // Combine styles
  const variantStyles = getVariantStyles();
  const sizeStyles = getSizeStyles();
  const imageDimensions = getImageDimensions();

  const containerStyle = [
    styles.container,
    variantStyles,
    sizeStyles,
    style,
  ];

  const animatedStyle = animated ? {
    transform: [{ scale: animatedValue }],
  } : {};

  // Render image
  const renderImage = () => {
    if (!image && !imageSource) return null;

    const imageProps = {
      style: [
        styles.image,
        imageDimensions,
        imageStyle,
      ],
      source: imageSource || { uri: image },
      resizeMode: 'cover',
    };

    if (imagePosition === 'background') {
      return (
        <ImageBackground {...imageProps}>
          <View style={styles.imageOverlay} />
        </ImageBackground>
      );
    }

    return <Image {...imageProps} alt={imageProps.alt || 'Card image'} />;
  };

  // Render badge
  const renderBadge = () => {
    if (!badge) return null;

    return (
      <View style={[styles.badge, badgeStyle]}>
        <Text style={styles.badgeText}>{badge}</Text>
      </View>
    );
  };

  // Render price
  const renderPrice = () => {
    if (!price) return null;

    return (
      <Text style={[styles.price, priceStyle]}>
        {price}
      </Text>
    );
  };

  // Render rating
  const renderRating = () => {
    if (!rating) return null;

    return (
      <View style={styles.ratingContainer}>
        <Text style={[styles.rating, ratingStyle]}>
          {rating}
        </Text>
      </View>
    );
  };

  // Render content
  const renderContent = () => {
    if (children) return children;

    return (
      <View style={styles.content}>
        {title && (
          <Text style={[styles.title, titleStyle]}>{title}</Text>
        )}
        {subtitle && (
          <Text style={[styles.subtitle, subtitleStyle]}>{subtitle}</Text>
        )}
        {description && (
          <Text style={[styles.description, descriptionStyle]}>{description}</Text>
        )}
        
        <View style={styles.metadata}>
          {renderRating()}
          {renderPrice()}
        </View>
      </View>
    );
  };

  // Render card based on image position
  const renderCard = () => {
    const content = (
      <>
        {imagePosition === 'top' && renderImage()}
        <View style={styles.cardBody}>
          {renderBadge()}
          {renderContent()}
        </View>
        {imagePosition === 'bottom' && renderImage()}
      </>
    );

    if (imagePosition === 'background') {
      return (
        <ImageBackground
          source={imageSource || { uri: image }}
          style={[styles.backgroundImage, imageDimensions]}
          imageStyle={[
            styles.backgroundImageStyle,
            sizeStyles,
          ]}
        >
          <View style={styles.backgroundOverlay}>
            {renderBadge()}
            {renderContent()}
          </View>
        </ImageBackground>
      );
    }

    return content;
  };

  const CardComponent = onPress ? TouchableOpacity : View;

  return (
    <Animated.View style={animatedStyle}>
      <CardComponent
        style={containerStyle}
        onPress={onPress}
        onLongPress={onLongPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
        accessible={true}
        accessibilityLabel={accessibilityLabel || title}
        accessibilityHint={accessibilityHint}
        accessibilityRole={onPress ? accessibilityRole : 'none'}
        accessibilityState={{ disabled }}
        testID={testID}
        activeOpacity={0.8}
        {...props}
      >
        {renderCard()}
      </CardComponent>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    position: 'relative',
  },
  cardBody: {
    flex: 1,
  },
  image: {
    width: '100%',
    borderTopLeftRadius: borderRadius.lg,
    borderTopRightRadius: borderRadius.lg,
  },
  backgroundImage: {
    width: '100%',
  },
  backgroundImageStyle: {
    borderRadius: borderRadius.lg,
  },
  backgroundOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: spacing[4],
    justifyContent: 'flex-end',
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.15)',
  },
  content: {
    flex: 1,
  },
  title: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
    color: COLORS.cream,
    marginBottom: spacing[2],
  },
  subtitle: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.fontSize.base,
    color: COLORS.silver,
    marginBottom: spacing[2],
  },
  description: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.fontSize.sm,
    color: COLORS.silver,
    lineHeight: typography.lineHeight.relaxed,
    opacity: 0.8,
  },
  badge: {
    position: 'absolute',
    top: spacing[3],
    right: spacing[3],
    backgroundColor: COLORS.accent,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1],
    borderRadius: borderRadius.sm,
    zIndex: 10,
  },
  badgeText: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
    color: COLORS.cream,
  },
  metadata: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing[3],
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rating: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: COLORS.silver,
  },
  price: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: COLORS.accent,
  },
});

export default Card;
