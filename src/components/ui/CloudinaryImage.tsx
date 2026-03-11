import React, { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';

interface CloudinaryImageProps {
  publicId: string;
  alt?: string; // Made optional with default value
  className?: string;
  width?: number;
  height?: number;
  quality?: string | number;
  format?: string;
  crop?: string;
  gravity?: string;
  aspectRatio?: string;
  loading?: 'lazy' | 'eager';
  placeholder?: 'blur' | 'empty';
  zoomable?: boolean;
  onLoad?: () => void;
  onError?: () => void;
}

export const CloudinaryImage: React.FC<CloudinaryImageProps> = ({
  publicId,
  alt = 'Image', // Default alt text to prevent missing alt errors
  className,
  width = 800,
  height = 600,
  quality = 'auto:good',
  format = 'auto',
  crop = 'fill',
  gravity = 'auto',
  aspectRatio,
  loading = 'lazy',
  placeholder = 'blur',
  zoomable = false,
  onLoad,
  onError
}) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const [useFallback, setUseFallback] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  // Generate Cloudinary URL with transformations
  const generateCloudinaryUrl = (options: {
    width?: number;
    height?: number;
    quality?: string | number;
    format?: string;
    crop?: string;
    gravity?: string;
    aspectRatio?: string;
  } = {}) => {
    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    if (!cloudName) {
      console.warn('Cloudinary cloud name not configured');
      return '';
    }

    const {
      width: w = width,
      height: h = height,
      quality: q = quality,
      format: f = format,
      crop: c = crop,
      gravity: g = gravity,
      aspectRatio: ar = aspectRatio
    } = options;

    let transformations: string[] = [];

    // Add aspect ratio if specified
    if (ar) {
      transformations.push(`ar_${ar}`);
    }

    // Add crop and gravity
    if (c) {
      transformations.push(`c_${c}`);
    }
    if (g) {
      transformations.push(`g_${g}`);
    }

    // Add dimensions
    if (w) transformations.push(`w_${w}`);
    if (h) transformations.push(`h_${h}`);

    // Add quality
    if (q) {
      transformations.push(`q_${q}`);
    }

    // Add format
    if (f) {
      transformations.push(`f_${f}`);
    }

    const transformationString = transformations.length > 0 
      ? transformations.join(',') 
      : '';

    return `https://res.cloudinary.com/${cloudName}/image/upload/${transformationString}/${publicId}`;
  };

  // Generate fallback placeholder URL
  const generatePlaceholderUrl = (options: {
    width?: number;
    height?: number;
    text?: string;
  } = {}) => {
    const {
      width: w = width,
      height: h = height,
      text = 'No Image'
    } = options;
    
    return `/api/placeholder?w=${w}&h=${h}&text=${encodeURIComponent(text)}`;
  };

  // Generate different image URLs for different scenarios
  const imageUrl = useFallback || publicId === 'placeholder'
    ? generatePlaceholderUrl({ text: alt || 'Service Image' })
    : generateCloudinaryUrl({
        width,
        height,
        quality,
        format,
        crop,
        gravity,
        aspectRatio
      });

  const thumbnailUrl = useFallback || publicId === 'placeholder'
    ? generatePlaceholderUrl({ width: 100, height: 100, text: 'Thumb' })
    : generateCloudinaryUrl({
        width: 100,
        height: 100,
        quality: 'auto:low',
        crop: 'thumb',
        gravity: 'face'
      });

  const zoomedUrl = useFallback || publicId === 'placeholder'
    ? generatePlaceholderUrl({ width: width * 2, height: height * 2, text: alt || 'Service Image' })
    : generateCloudinaryUrl({
        width: width * 2,
        height: height * 2,
        quality: 'auto:best',
        format: 'auto',
        crop: 'fill'
      });

  const placeholderUrl = placeholder === 'blur' 
    ? generatePlaceholderUrl({ width: 20, height: 20, text: '' })
    : '';

  const handleImageLoad = () => {
    setIsLoaded(true);
    setHasError(false);
    onLoad?.();
  };

  const handleImageError = () => {
    if (!useFallback) {
      // Try fallback on first error
      setUseFallback(true);
      setHasError(false);
    } else {
      // If fallback also fails, show error state
      setHasError(true);
      setIsLoaded(false);
    }
    onError?.();
  };

  const handleZoom = () => {
    if (zoomable) {
      setIsZoomed(!isZoomed);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape' && isZoomed) {
      setIsZoomed(false);
    }
  };

  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isZoomed) {
        setIsZoomed(false);
      }
    };

    if (isZoomed) {
      document.addEventListener('keydown', handleGlobalKeyDown);
      document.body.style.overflow = 'hidden';
    } else {
      document.removeEventListener('keydown', handleGlobalKeyDown);
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.removeEventListener('keydown', handleGlobalKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isZoomed]);

  if (hasError) {
    return (
      <div className={cn(
        'flex items-center justify-center bg-gray-200 text-gray-500',
        className
      )} style={{ width, height }}>
        <div className="text-center p-4">
          <div className="text-4xl mb-2">🖼️</div>
          <p className="text-sm">Failed to load image</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className={cn('relative inline-block', className)}>
        <Image
          ref={imgRef}
          src={imageUrl}
          alt={alt}
          width={width}
          height={height}
          loading={loading}
          onLoad={handleImageLoad}
          onError={handleImageError}
          className={cn(
            'transition-all duration-300',
            zoomable && 'cursor-pointer hover:opacity-90',
            !isLoaded && placeholder === 'blur' && 'blur-sm',
            className
          )}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
        
        {zoomable && (
          <button
            onClick={handleZoom}
            className="absolute top-2 right-2 bg-white/80 backdrop-blur-sm rounded-full p-2 hover:bg-white/90 transition-colors"
            aria-label="Zoom image"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
            </svg>
          </button>
        )}
      </div>

      {/* Zoom Modal */}
      {isZoomed && (
        <div 
          className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setIsZoomed(false)}
          onKeyDown={handleKeyDown}
          role="dialog"
          aria-modal="true"
          aria-label="Zoomed image view"
        >
          <div className="relative max-w-90vw max-h-90vh">
            <Image
              src={zoomedUrl}
              alt={alt}
              width={width * 2}
              height={height * 2}
              className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
              onLoad={handleImageLoad}
              onError={handleImageError}
            />
            <button
              onClick={() => setIsZoomed(false)}
              className="absolute top-4 right-4 bg-white/80 backdrop-blur-sm rounded-full p-2 hover:bg-white/90 transition-colors"
              aria-label="Close zoom"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </>
  );
};
