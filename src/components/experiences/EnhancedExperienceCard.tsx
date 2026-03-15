'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Star, Heart, Users, Award, Shield, Clock, MapPin } from 'lucide-react';
import { CloudinaryImage } from '@/components/ui/CloudinaryImage';
import { useToggleFavorite } from '@/hooks/useUnifiedQuery';
import { formatCurrency, formatDistance } from '@/lib/shared-utils';
import { Service, ListingStatus } from '@/types/shared-types';
import EcoScore from '@/components/common/EcoScore';
import SustainabilityTags from '@/components/common/SustainabilityTags';
import LanguageSwitcher from '@/components/common/LanguageSwitcher';

// Mock services for now - replace with actual implementations
const enhancedTranslationService = {
  translateListing: async (data: any, language: string, userId?: string) => {
    // Mock translation - in real app, this would call an API
    return {
      title: data.title,
      description: data.description
    };
  }
};

const enhancedCurrencyService = {
  formatCurrency: async (amount: number, currency: string, locale: string) => {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currency
    }).format(amount);
  },
  convertForUser: async (amount: number, fromCurrency: string, userId: number) => {
    // Mock conversion - in real app, this would call an API
    return {
      convertedAmount: amount,
      convertedCurrency: fromCurrency,
      formattedConverted: new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: fromCurrency
      }).format(amount),
      formattedOriginal: new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: fromCurrency
      }).format(amount)
    };
  }
};

interface Experience {
  id: string;
  title: string;
  description: string;
  category: 'experience' | 'activity' | 'adventure' | 'cultural' | 'wildlife' | 'luxury' | 'family' | 'romantic' | 'business';
  location: string;
  price: number;
  currency: string;
  rating: number;
  reviewCount: number;
  duration: string;
  maxGroupSize: number;
  images: string[];
  host: {
    name: string;
    isSuperhost: boolean;
    trustScore?: number;
  };
  ecoScore?: number;
  ecoVerified?: boolean;
  sustainabilityTags?: Array<{
    id: string;
    name: string;
    displayName: string;
    description: string;
    icon: string;
    category: 'energy' | 'water' | 'waste' | 'materials' | 'community';
    verified?: boolean;
  }>;
  isFixedPrice?: boolean;
  isGuestFavorite?: boolean;
}

// Experience interface (extends Service for experience-specific features)
interface Experience extends Omit<Service, 'category' | 'images' | 'location'> {
  id: string;
  title: string;
  description: string;
  category: 'experience' | 'activity' | 'adventure' | 'cultural' | 'wildlife' | 'luxury' | 'family' | 'romantic' | 'business';
  location: string; // Override to use string instead of Location object
  price: number;
  currency: string;
  images: string[]; // Override to use string array instead of object array
  duration_minutes?: number;
  group_size?: {
    min: number;
    max: number;
  };
  difficulty_level?: 'easy' | 'moderate' | 'challenging';
  equipment_included?: boolean;
  meeting_point?: string;
  languages?: string[];
}

interface EnhancedExperienceCardProps {
  experience: Experience;
  currentLanguage: string;
  currentCurrency: string;
  userId?: number;
  onLanguageChange: (language: string) => void;
  onCurrencyChange: (currency: string) => void;
  compact?: boolean;
  showSustainability?: boolean;
  className?: string;
}

const EnhancedExperienceCard: React.FC<EnhancedExperienceCardProps> = ({
  experience,
  currentLanguage,
  currentCurrency,
  userId,
  onLanguageChange,
  onCurrencyChange,
  compact = false,
  showSustainability = true,
  className = ''
}) => {
  const router = useRouter();
  const [translatedContent, setTranslatedContent] = useState<{
    title?: string;
    description?: string;
    location?: string;
  }>({});
  const [convertedPrice, setConvertedPrice] = useState<{
    amount: number;
    currency: string;
    formatted: string;
    originalFormatted: string;
  } | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);

  const handleCardClick = () => {
    router.push(`/experiences/${experience.id}`);
  };

  useEffect(() => {
    const translateContent = async () => {
      if (currentLanguage === 'en') {
        // No translation needed for English
        setTranslatedContent({
          title: experience.title,
          description: experience.description,
          location: experience.location
        });
        return;
      }

      setIsTranslating(true);
      try {
        const translated = await enhancedTranslationService.translateListing({
          title: experience.title,
          description: experience.description,
          category: experience.category,
          tags: []
        }, currentLanguage, userId?.toString());

        setTranslatedContent({
          title: translated.title,
          description: translated.description,
          location: experience.location // Location names typically not translated
        });
      } catch (error) {
        console.error('Translation failed:', error);
        // Fallback to original content
        setTranslatedContent({
          title: experience.title,
          description: experience.description,
          location: experience.location
        });
      } finally {
        setIsTranslating(false);
      }
    };

    translateContent();
  }, [experience, currentLanguage, userId]);

  useEffect(() => {
    const convertPrice = async () => {
      if (experience.isFixedPrice || currentCurrency === experience.currency) {
        // No conversion needed
        const formatted = await enhancedCurrencyService.formatCurrency(
          experience.price,
          experience.currency,
          'en-US'
        );
        setConvertedPrice({
          amount: experience.price,
          currency: experience.currency,
          formatted,
          originalFormatted: formatted
        });
        return;
      }

      setIsConverting(true);
      try {
        const conversion = await enhancedCurrencyService.convertForUser(
          experience.price,
          experience.currency,
          userId || 0
        );

        setConvertedPrice({
          amount: conversion.convertedAmount,
          currency: conversion.convertedCurrency,
          formatted: conversion.formattedConverted || '',
          originalFormatted: conversion.formattedOriginal || ''
        });
      } catch (error) {
        console.error('Currency conversion failed:', error);
        // Fallback to original price
        const formatted = await enhancedCurrencyService.formatCurrency(
          experience.price,
          experience.currency,
          'en-US'
        );
        setConvertedPrice({
          amount: experience.price,
          currency: experience.currency,
          formatted,
          originalFormatted: formatted
        });
      } finally {
        setIsConverting(false);
      }
    };

    convertPrice();
  }, [experience, currentCurrency, userId]);

  const handleFavoriteToggle = () => {
    setIsFavorite(!isFavorite);
    // In a real app, this would call an API to save/remove from favorites
  };

  if (compact) {
    return (
      <div 
        className={`bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow cursor-pointer ${className}`}
        onClick={handleCardClick}
      >
        <div className="relative">
          {/* Main Image */}
          <Image
            src={experience.images[0] || '/api/placeholder/300/200'}
            alt={translatedContent.title || experience.title}
            width={400}
            height={200}
            className="w-full h-48 object-cover"
            priority={true}
          />
          
          {/* Additional Photos Gallery */}
          {experience.images && experience.images.length > 1 && (
            <div className="absolute top-2 left-1/2 transform -translate-x-1/2 flex gap-2">
              {experience.images.slice(0, 3).map((img, idx) => (
                <div key={idx} className="w-8 h-8 rounded-lg overflow-hidden border border-white/10">
                  <Image
                    src={img}
                    alt={`Experience photo ${idx + 1}`}
                    width={32}
                    height={32}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
              <div className="absolute bottom-2 left-1/2 bg-black/70 text-white px-2 py-1 rounded-full text-xs font-medium">
                +{experience.images.length - 3}
              </div>
            </div>
          )}
          
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleFavoriteToggle();
            }}
            className="absolute top-3 right-3 p-2 bg-white rounded-full shadow-md hover:shadow-lg transition-shadow"
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-600'}`} />
          </button>
          
          {experience.ecoScore && (
            <div className="absolute top-3 left-3">
              <EcoScore score={experience.ecoScore} isVerified={experience.ecoVerified} compact />
            </div>
          )}
        </div>

        <div className="p-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-lg font-semibold text-gray-900 truncate">
              {isTranslating ? 'Translating...' : (translatedContent.title || experience.title)}
            </h3>
            <div className="flex items-center space-x-1">
              <Star className="w-4 h-4 text-yellow-500 fill-current" />
              <span className="text-sm text-gray-700">{experience.rating}</span>
            </div>
          </div>

          <div className="flex items-center space-x-2 text-sm text-gray-600 mb-2">
            <MapPin className="w-4 h-4" />
            <span>{translatedContent.location || experience.location}</span>
          </div>

          <p className="text-gray-600 text-sm mb-3 line-clamp-2">
            {isTranslating ? 'Translating...' : (translatedContent.description || experience.description)}
          </p>

          <div className="flex items-center justify-between">
            <div>
              {isConverting ? (
                <div className="animate-pulse">
                  <div className="h-6 w-20 bg-gray-200 rounded"></div>
                </div>
              ) : convertedPrice ? (
                <div>
                  <div className="text-lg font-semibold text-gray-900">
                    {convertedPrice.formatted}
                  </div>
                  {convertedPrice.currency !== experience.currency && (
                    <div className="text-xs text-gray-500">
                      {convertedPrice.originalFormatted}
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-lg font-semibold text-gray-900">
                  {experience.currency} {experience.price}
                </div>
              )}
              <div className="text-xs text-gray-500">per person</div>
            </div>

            <div className="flex items-center space-x-2">
              <Users className="w-4 h-4 text-gray-500" />
              <span className="text-sm text-gray-600">{experience.maxGroupSize}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className={`group relative bg-bnb-glass/20 backdrop-blur-xl border border-bnb-silver/30 rounded-xl overflow-hidden hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 motion-safe:transition-all motion-reduce:transition-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-bnb-accent/50 focus:ring-offset-2 ${className}`}
      onClick={handleCardClick}
    >
      {/* Image Section - Airbnb Style with Mira Theme */}
      <div className="relative aspect-square overflow-hidden">
        <Image
          src={experience.images[0] || '/api/placeholder/400/400'}
          alt={translatedContent.title || experience.title || 'Experience image'}
          width={400}
          height={400}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        
        {/* Gradient Overlay for better text readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        
        {/* Favorite Button - Airbnb Style */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleFavoriteToggle();
          }}
          className="absolute top-3 right-3 p-2.5 bg-bnb-glass/90 backdrop-blur-sm rounded-full shadow-lg hover:shadow-xl hover:scale-110 transition-all duration-200 group/favorite border border-bnb-silver/30"
        >
          <Heart className={`w-5 h-5 transition-colors duration-200 ${isFavorite ? 'fill-red-500 text-red-500' : 'text-bnb-neutral-600 group-hover/favorite:text-red-500'} drop-shadow-lg`} />
        </button>
        
        {/* Guest Favorite Badge */}
        {experience.isGuestFavorite && (
          <div className="absolute top-3 left-3">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-black/80 text-white">
              Guest favorite
            </span>
          </div>
        )}
      </div>

      {/* Content Section - Airbnb Style with Mira Theme */}
      <div className="p-3 space-y-1">
        {/* Location as Title */}
        <h3 className="text-sm font-semibold text-bnb-text-primary line-clamp-1 group-hover:text-bnb-accent transition-colors duration-200">
          {isTranslating ? 'Translating...' : (translatedContent.location || experience.location)}
        </h3>

        {/* Details: Duration and Rating */}
        <div className="flex items-center gap-1 text-sm text-bnb-text-secondary">
          <span>{experience.duration}</span>
          {experience.rating > 0 && (
            <>
              <span className="text-bnb-text-muted">•</span>
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 text-amber-500 fill-current" />
                <span className="font-medium text-bnb-text-primary">{experience.rating}</span>
                {experience.reviewCount > 0 && (
                  <span className="text-bnb-text-secondary">({experience.reviewCount})</span>
                )}
              </div>
            </>
          )}
        </div>

        {/* Price - Airbnb Style with Mira Theme */}
        <div className="text-sm font-semibold text-bnb-text-primary">
          <span className="text-bnb-accent">{convertedPrice?.formatted || `${experience.currency} ${experience.price}`}</span>
          <span className="font-normal text-bnb-text-secondary"> per person</span>
        </div>

        {/* Additional Features */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Max Group Size */}
          <div className="flex items-center gap-1 text-xs text-bnb-text-secondary">
            <Users className="w-4 h-4" />
            <span>Max {experience.maxGroupSize}</span>
          </div>

          {/* Category Badge */}
          <div className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-bnb-accent/20 text-bnb-accent border border-bnb-accent/30">
            {experience.category.charAt(0).toUpperCase() + experience.category.slice(1)}
          </div>

          {/* Eco Score */}
          {experience.ecoScore && (
            <div className="flex items-center gap-1">
              <div className="w-4 h-4 rounded-full bg-green-100 flex items-center justify-center">
                <span className="text-xs font-bold text-green-600">{experience.ecoScore}</span>
              </div>
              {experience.ecoVerified && (
                <span className="text-xs text-green-600">• Verified</span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EnhancedExperienceCard;
