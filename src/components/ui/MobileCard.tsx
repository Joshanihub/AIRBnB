'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Heart, Star, MapPin, Users, Calendar, ChevronRight, MoreVertical, Share2, Eye } from 'lucide-react';
import { motion, AnimatePresence, PanInfo, useMotionValue, useTransform } from 'framer-motion';
import { clsx } from 'clsx';

interface MobilePropertyCardProps {
  id: string | number;
  title: string;
  description?: string;
  price: number;
  currency?: string;
  images?: string[];
  rating?: number;
  reviewCount?: number;
  location?: string;
  isSpotlight?: boolean;
  isSaved?: boolean;
  tags?: string[];
  capacity?: number;
  beds?: number;
  baths?: number;
  href: string;
  onSave?: () => void;
  onShare?: () => void;
  variant?: 'default' | 'horizontal' | 'featured';
}

export function MobilePropertyCard({
  id,
  title,
  description,
  price,
  currency = 'USD',
  images = [],
  rating,
  reviewCount,
  location,
  isSpotlight,
  isSaved: initialIsSaved,
  tags = [],
  capacity,
  beds,
  baths,
  href,
  onSave,
  onShare,
  variant = 'default'
}: MobilePropertyCardProps) {
  const [isSaved, setIsSaved] = useState(initialIsSaved);
  const [currentImage, setCurrentImage] = useState(0);
  const [showActions, setShowActions] = useState(false);

  const handleSave = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsSaved(!isSaved);
    onSave?.();
  };

  const handleShare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onShare?.();
  };

  // Swipe handler for image carousel
  const handleDragEnd = (e: any, info: PanInfo) => {
    const threshold = 50;
    if (info.offset.x < -threshold && currentImage < images.length - 1) {
      setCurrentImage(prev => prev + 1);
    } else if (info.offset.x > threshold && currentImage > 0) {
      setCurrentImage(prev => prev - 1);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  if (variant === 'horizontal') {
    return (
      <Link href={href} className="block">
        <motion.div
          whileTap={{ scale: 0.98 }}
          className="mobile-card-horizontal"
        >
          {/* Image */}
          <div className="mobile-card-image relative">
            {images[0] ? (
              <Image
                src={images[0]}
                alt={title}
                width={400}
                height={300}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-bnb-glass/60 flex items-center justify-center">
                <span className="text-bnb-text-muted text-sm font-medium">No image</span>
              </div>
            )}
            
            {isSpotlight && (
              <div className="absolute top-2 left-2 px-2 py-1 bg-bnb-accent text-white text-[10px] font-bold rounded-full uppercase">
                Featured
              </div>
            )}

            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={handleSave}
              className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center"
            >
              <Heart
                className={clsx(
                  'w-4 h-4 transition-colors',
                  isSaved ? 'fill-red-500 text-red-500' : 'text-white'
                )}
              />
            </motion.button>
          </div>

          {/* Content */}
          <div className="flex-1 flex flex-col justify-between min-w-0">
            <div>
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-bold text-bnb-cream text-sm line-clamp-2">
                  {title}
                </h3>
                {rating !== undefined && (
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <Star className="w-3 h-3 fill-bnb-accent text-bnb-accent" />
                    <span className="text-xs font-medium text-bnb-cream">
                      {rating.toFixed(1)}
                    </span>
                  </div>
                )}
              </div>

              {location && (
                <div className="flex items-center gap-1 mt-1 text-bnb-silver/60">
                  <MapPin className="w-3 h-3" />
                  <span className="text-xs truncate">{location}</span>
                </div>
              )}

              {description && (
                <p className="text-xs text-bnb-silver/40 mt-2 line-clamp-2">
                  {description}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between mt-3">
              <div className="text-bnb-cream font-bold">
                {formatPrice(price)}
                <span className="text-xs font-normal text-bnb-silver/60">/night</span>
              </div>

              {capacity && (
                <div className="flex items-center gap-1 text-bnb-silver/60 text-xs">
                  <Users className="w-3 h-3" />
                  <span>{capacity} guests</span>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </Link>
    );
  }

  // Default and featured variants
  return (
    <Link href={href} className="block">
      <motion.div
        whileTap={{ scale: 0.98 }}
        className={clsx(
          'mobile-property-card',
          variant === 'featured' && 'ring-1 ring-bnb-accent/30'
        )}
      >
        {/* Image Carousel */}
        <div className="mobile-card-image">
          <motion.div
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.1}
            onDragEnd={handleDragEnd}
            className="relative w-full h-full cursor-grab active:cursor-grabbing"
          >
            {images[currentImage] ? (
              <Image
                src={images[currentImage]}
                alt={`${title} - Image ${currentImage + 1}`}
                width={400}
                height={300}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-bnb-glass/60 flex items-center justify-center">
                <span className="text-bnb-text-muted font-medium">No image</span>
              </div>
            )}

            {/* Image Navigation Dots */}
            {images.length > 1 && (
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                {images.slice(0, 5).map((_, index) => (
                  <button
                    key={index}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setCurrentImage(index);
                    }}
                    className={clsx(
                      'w-1.5 h-1.5 rounded-full transition-all',
                      currentImage === index
                        ? 'bg-white w-4'
                        : 'bg-white/50'
                    )}
                  />
                ))}
              </div>
            )}
          </motion.div>

          {/* Overlay Actions */}
          <div className="mobile-card-actions">
            {isSpotlight && (
              <div className="px-2 py-1 bg-bnb-accent text-white text-[10px] font-bold rounded-full uppercase flex items-center gap-1">
                <Eye className="w-3 h-3" />
                Featured
              </div>
            )}
            
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={handleShare}
              className="mobile-card-action-btn"
            >
              <Share2 className="w-4 h-4" />
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={handleSave}
              className="mobile-card-action-btn"
            >
              <Heart
                className={clsx(
                  'w-4 h-4 transition-colors',
                  isSaved ? 'fill-red-500 text-red-500' : ''
                )}
              />
            </motion.button>
          </div>

          {/* Price Badge */}
          <div className="mobile-price-badge">
            {formatPrice(price)}
            <span className="text-xs font-normal text-bnb-silver/80">/night</span>
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          {/* Title & Rating */}
          <div className="flex items-start justify-between gap-2 mb-2">
            <h3 className="font-bold text-bnb-cream line-clamp-2 leading-tight">
              {title}
            </h3>
            {rating !== undefined && (
              <div className="flex items-center gap-1 flex-shrink-0">
                <Star className="w-4 h-4 fill-bnb-accent text-bnb-accent" />
                <span className="text-sm font-bold text-bnb-cream">
                  {rating.toFixed(1)}
                </span>
                {reviewCount !== undefined && (
                  <span className="text-xs text-bnb-silver/60">
                    ({reviewCount})
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Location */}
          {location && (
            <div className="flex items-center gap-1 text-bnb-silver/60 mb-3">
              <MapPin className="w-3.5 h-3.5" />
              <span className="text-sm truncate">{location}</span>
            </div>
          )}

          {/* Tags */}
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-3">
              {tags.slice(0, 3).map(tag => (
                <span
                  key={tag}
                  className="text-[10px] bg-bnb-glass/30 border border-bnb-silver/30 px-2 py-1 rounded-lg uppercase font-semibold text-bnb-text-secondary tracking-wider"
                >
                  {tag.replace('-', ' ')}
                </span>
              ))}
            </div>
          )}

          {/* Capacity Info */}
          {(capacity || beds || baths) && (
            <div className="flex items-center gap-4 text-bnb-silver/60 text-sm">
              {capacity && (
                <span className="flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" />
                  {capacity} guests
                </span>
              )}
              {beds && (
                <span>{beds} beds</span>
              )}
              {baths && (
                <span>{baths} baths</span>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </Link>
  );
}

// Mobile Service Card
interface MobileServiceCardProps {
  id: string | number;
  name: string;
  description?: string;
  price: number;
  currency?: string;
  image?: string;
  rating?: number;
  provider?: {
    name: string;
    avatar?: string;
    verified?: boolean;
  };
  isMobile?: boolean;
  category?: string;
  href: string;
}

export function MobileServiceCard({
  id,
  name,
  description,
  price,
  currency = 'USD',
  image,
  rating,
  provider,
  isMobile,
  category,
  href
}: MobileServiceCardProps) {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
    }).format(price);
  };

  return (
    <Link href={href} className="block">
      <motion.div
        whileTap={{ scale: 0.98 }}
        className="mobile-property-card"
      >
        {/* Image */}
        <div className="mobile-card-image">
          {image ? (
            <Image
              src={image}
              alt={name}
              width={400}
              height={300}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-bnb-glass/60 flex items-center justify-center">
              <span className="text-bnb-text-muted font-medium">No image</span>
            </div>
          )}

          <div className="absolute top-3 left-3 flex gap-2">
            {category && (
              <span className="px-2 py-1 bg-bnb-dark/90 backdrop-blur-sm text-bnb-text-primary text-[10px] font-bold rounded-full uppercase">
                {category}
              </span>
            )}
            {isMobile && (
              <span className="px-2 py-1 bg-green-500/20 text-green-400 text-[10px] font-bold rounded-full">
                Mobile
              </span>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          <h3 className="font-bold text-bnb-cream line-clamp-2 mb-2">
            {name}
          </h3>

          {provider && (
            <div className="flex items-center gap-2 mb-2">
              {provider.avatar ? (
                <Image
                  src={provider.avatar}
                  alt={provider.name}
                  width={24}
                  height={24}
                  className="w-6 h-6 rounded-full object-cover"
                />
              ) : (
                <div className="w-6 h-6 rounded-full bg-bnb-accent/20 flex items-center justify-center">
                  <span className="text-xs font-bold text-bnb-accent">
                    {provider.name[0]}
                  </span>
                </div>
              )}
              <span className="text-sm text-bnb-silver/60">
                {provider.name}
              </span>
              {provider.verified && (
                <span className="text-[10px] text-green-400 font-bold">
                  ✓ Verified
                </span>
              )}
            </div>
          )}

          {description && (
            <p className="text-xs text-bnb-silver/40 line-clamp-2 mb-3">
              {description}
            </p>
          )}

          <div className="flex items-center justify-between">
            <div className="text-bnb-cream font-bold">
              {formatPrice(price)}
            </div>

            {rating !== undefined && (
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 fill-bnb-accent text-bnb-accent" />
                <span className="text-sm font-bold text-bnb-cream">
                  {rating.toFixed(1)}
                </span>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </Link>
  );
}

// Mobile Skeleton Card
export function MobileCardSkeleton() {
  return (
    <div className="mobile-card-skeleton">
      <div className="mobile-card-skeleton-image mobile-skeleton" />
      <div className="mobile-card-skeleton-content">
        <div className="mobile-card-skeleton-title mobile-skeleton" />
        <div className="mobile-card-skeleton-text mobile-skeleton" />
        <div className="mobile-card-skeleton-price mobile-skeleton" />
      </div>
    </div>
  );
}