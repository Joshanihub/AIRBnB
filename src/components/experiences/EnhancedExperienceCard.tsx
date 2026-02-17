'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Star, Heart, MapPin, Calendar, Users, DollarSign, Globe, Leaf, CheckCircle } from 'lucide-react';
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
      className={`bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow cursor-pointer ${className}`}
      onClick={handleCardClick}
    >
      <div className="relative">
        <Image
          src={experience.images[0] || '/api/placeholder/400/250'}
          alt={translatedContent.title || experience.title}
          width={400}
          height={250}
          className="w-full h-64 object-cover"
        />
        
        {/* Show all photos button - Airbnb style */}
        {experience.images && experience.images.length > 1 && (
          <div className="absolute bottom-4 right-4">
            <button 
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                window.location.href = `/experiences/${experience.id}#photos`;
              }}
              className="flex items-center gap-2 px-3 py-2 bg-black/60 backdrop-blur-sm rounded-lg border border-white/10 hover:bg-black/80 transition-colors"
            >
              <div className="w-4 h-4 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4 text-white">
                  <path fillRule="evenodd" d="M3 11.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm5 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm5 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm-10-5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm5 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm5 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm-10-5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm5 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm5 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z"/>
                </svg>
              </div>
              <span className="text-white text-sm font-medium">Show all photos</span>
            </button>
          </div>
        )}
        
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleFavoriteToggle();
          }}
          className="absolute top-4 right-4 p-2 bg-white rounded-full shadow-md hover:shadow-lg transition-shadow"
        >
          <Heart className={`w-5 h-5 ${isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-600'}`} />
        </button>
        
        {experience.ecoScore && (
          <div className="absolute top-4 left-4">
            <EcoScore score={experience.ecoScore} isVerified={experience.ecoVerified} compact />
          </div>
        )}

        {/* Language and Currency switchers */}
        <div className="absolute bottom-4 right-4 flex space-x-2">
          <LanguageSwitcher
            currentLanguage={currentLanguage}
            onLanguageChange={onLanguageChange}
            compact
          />
        </div>
      </div>

      <div className="p-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xl font-bold text-gray-900">
            {isTranslating ? 'Translating...' : (translatedContent.title || experience.title)}
          </h3>
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-1">
              <Star className="w-5 h-5 text-yellow-500 fill-current" />
              <span className="font-semibold text-gray-900">{experience.rating}</span>
            </div>
            <span className="text-sm text-gray-500">({experience.reviewCount} reviews)</span>
          </div>
        </div>

        <div className="flex items-center space-x-4 text-sm text-gray-600 mb-4">
          <div className="flex items-center space-x-1">
            <MapPin className="w-4 h-4" />
            <span>{translatedContent.location || experience.location}</span>
          </div>
          <div className="flex items-center space-x-1">
            <Calendar className="w-4 h-4" />
            <span>{experience.duration}</span>
          </div>
          <div className="flex items-center space-x-1">
            <Users className="w-4 h-4" />
            <span>Max {experience.maxGroupSize} people</span>
          </div>
        </div>

        <p className="text-gray-700 mb-4 line-clamp-3">
          {isTranslating ? 'Translating...' : (translatedContent.description || experience.description)}
        </p>

        {/* Sustainability Section */}
        {showSustainability && experience.sustainabilityTags && experience.sustainabilityTags.length > 0 && (
          <div className="mb-4">
            <SustainabilityTags
              tags={experience.sustainabilityTags}
              compact
              className="mb-3"
            />
          </div>
        )}

        <div className="flex items-center justify-between pt-4 border-t border-gray-200">
          <div>
            {isConverting ? (
              <div className="animate-pulse">
                <div className="h-8 w-24 bg-gray-200 rounded"></div>
              </div>
            ) : convertedPrice ? (
              <div>
                <div className="text-2xl font-bold text-gray-900">
                  {convertedPrice.formatted}
                </div>
                {convertedPrice.currency !== experience.currency && (
                  <div className="text-sm text-gray-500">
                    Original: {convertedPrice.originalFormatted}
                  </div>
                )}
                <div className="text-sm text-gray-600">per person</div>
              </div>
            ) : (
              <div>
                <div className="text-2xl font-bold text-gray-900">
                  {experience.currency} {experience.price}
                </div>
                <div className="text-sm text-gray-600">per person</div>
              </div>
            )}
          </div>

          <div className="flex items-center space-x-3">
            <div className="text-right">
              <div className="text-sm font-medium text-gray-900">
                {experience.host.name}
              </div>
              {experience.host.isSuperhost && (
                <div className="flex items-center space-x-1 text-xs text-gray-600">
                  <CheckCircle className="w-3 h-3" />
                  <span>Superhost</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Book Now Button */}
        <div className="p-4 pt-0">
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              window.location.href = `/experiences/${experience.id}#booking`;
            }}
            className="w-full bg-bnb-accent text-white py-3 px-4 rounded-lg font-medium hover:bg-bnb-accent/90 transition-colors"
          >
            Book Now
          </button>
        </div>
      </div>
    </div>
  );
};

export default EnhancedExperienceCard;
