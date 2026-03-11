import { useState, useEffect } from 'react';
import api from '@/services/api';
import { useRouter } from 'next/navigation';

export type WizardData = {
  type: 'stay' | 'experience' | 'service';
  step: number;
  basicInfo: {
    name: string;
    description: string;
    category: string;
  };
  location: {
    address: string;
    city: string;
    country: string;
    lat: number;
    lng: number;
  };
  capacity: {
    guests: number;
    bedrooms: number;
    beds: number;
    baths: number;
  };
  amenities: string[];
  media: ({ url: string; publicId: string; category: string })[];
  pricing: {
    basePrice: number;
    cleaningFee: number;
    currency: string;
  };
  security: {
    instantBook: boolean;
    requireVerification: boolean;
    securityDeposit: number;
    cancellationPolicy: 'flexible' | 'moderate' | 'strict';
    checkInTime: string;
    checkOutTime: string;
    houseRules: string[];
  };
  availability: {
    minNights: number;
    maxNights: number;
    advanceNotice: number;
    preparationTime: number;
  };
};

const STORAGE_KEY = 'bnb_hosting_draft';
export const TOTAL_STEPS = 8;

const AVAILABLE_AMENITIES = [
  'WiFi', 'Air Conditioning', 'Kitchen', 'Free Parking', 'Swimming Pool',
  'Hot Tub', 'Gym', 'Washer', 'Dryer', 'TV', 'Workspace', 'Heating',
  'Iron', 'Hair Dryer', 'Smoke Detector', 'First Aid Kit', 'Fire Extinguisher',
  'Balcony', 'Garden', 'BBQ Grill',
];

export { AVAILABLE_AMENITIES };

export const useHostingWizard = () => {
  const router = useRouter();
  const [data, setData] = useState<WizardData>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : initialData;
    }
    return initialData;
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  const updateData = (updates: Partial<WizardData>) => {
    setData(prev => ({ ...prev, ...updates }));
  };

  const nextStep = () => {
    if (data.step < TOTAL_STEPS) updateData({ step: data.step + 1 });
  };
  const prevStep = () => updateData({ step: Math.max(1, data.step - 1) });

  const toggleAmenity = (amenity: string) => {
    const updated = data.amenities.includes(amenity)
      ? data.amenities.filter(a => a !== amenity)
      : [...data.amenities, amenity];
    updateData({ amenities: updated });
  };

  const submitProperty = async () => {
    setIsSubmitting(true);
    try {
      // Step 1: Create property
      const propertyData = {
        name: data.basicInfo.name,
        description: data.basicInfo.description,
        address: [data.location.address, data.location.city, data.location.country].filter(Boolean).join(', '),
        latitude: data.location.lat,
        longitude: data.location.lng,
        price_per_night: data.pricing.basePrice,
        cleaning_fee: data.pricing.cleaningFee,
        currency: data.pricing.currency,
        capacity: data.capacity.guests,
        bedrooms: data.capacity.bedrooms,
        beds: data.capacity.beds,
        baths: data.capacity.baths,
        self_check_in: true,
        amenities: data.amenities,
        // Security features
        instant_book: data.security.instantBook,
        require_verification: data.security.requireVerification,
        security_deposit: data.security.securityDeposit,
        cancellation_policy: data.security.cancellationPolicy,
        check_in_time: data.security.checkInTime,
        check_out_time: data.security.checkOutTime,
        house_rules: data.security.houseRules.join('\n'),
        // Availability settings
        min_nights: data.availability.minNights,
        max_nights: data.availability.maxNights,
        advance_notice: data.availability.advanceNotice,
        preparation_time: data.availability.preparationTime,
      };

      const response = await api.post('/host/properties', propertyData);
      const newRoomId = response.data?.id || response.data?.room?.id;

      // Step 2: Upload images if any are provided
      if (newRoomId && data.media.length > 0) {
        try {
          // Extract URLs from media objects for API
          const imageUrls = data.media.map(media => media.url);
          await api.post(`/rooms/${newRoomId}/images`, { urls: imageUrls });
        } catch (imgErr) {
          console.warn('Image upload failed (non-critical):', imgErr);
        }
      }

      // Clear draft and redirect
      localStorage.removeItem(STORAGE_KEY);
      router.push('/host/homes');

      return response.data;
    } catch (error) {
      console.error('Failed to create property:', error);
      throw error;
    } finally {
      setIsSubmitting(false);
    }
  };

  return { data, updateData, nextStep, prevStep, toggleAmenity, submitProperty, isSubmitting };
};

const initialData: WizardData = {
  type: 'stay',
  step: 1,
  basicInfo: { name: '', description: '', category: 'Entire Home' },
  location: { address: '', city: '', country: 'Kenya', lat: 0, lng: 0 },
  capacity: { guests: 2, bedrooms: 1, beds: 1, baths: 1 },
  amenities: [],
  media: [],
  pricing: { basePrice: 0, cleaningFee: 0, currency: 'USD' },
  security: {
    instantBook: false,
    requireVerification: true,
    securityDeposit: 100,
    cancellationPolicy: 'moderate',
    checkInTime: '15:00',
    checkOutTime: '11:00',
    houseRules: ['No smoking', 'No parties', 'Quiet hours after 10 PM']
  },
  availability: {
    minNights: 1,
    maxNights: 30,
    advanceNotice: 24,
    preparationTime: 2
  },
};
