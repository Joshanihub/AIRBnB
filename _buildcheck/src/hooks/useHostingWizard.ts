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
    lat: number;
    lng: number;
  };
  pricing: {
    basePrice: number;
    cleaningFee: number;
    currency: string;
  };
  media: string[];
};

const STORAGE_KEY = 'bnb_hosting_draft';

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

  const nextStep = () => updateData({ step: data.step + 1 });
  const prevStep = () => updateData({ step: Math.max(1, data.step - 1) });

  const submitProperty = async () => {
    setIsSubmitting(true);
    try {
      const propertyData = {
        name: data.basicInfo.name,
        description: data.basicInfo.description,
        address: data.location.address,
        latitude: data.location.lat,
        longitude: data.location.lng,
        price_per_night: data.pricing.basePrice,
        cleaning_fee: data.pricing.cleaningFee,
        capacity: 2, // Default value, should be added to wizard
        bedrooms: 1, // Default value, should be added to wizard
        beds: 1, // Default value, should be added to wizard
        baths: 1, // Default value, should be added to wizard
        self_check_in: true // Default value
      };

      const response = await api.post('/host/properties', propertyData);
      
      // Clear draft and redirect to host listings page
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

  return { data, updateData, nextStep, prevStep, submitProperty, isSubmitting };
};

const initialData: WizardData = {
  type: 'stay',
  step: 1,
  basicInfo: { name: '', description: '', category: 'Entire Home' },
  location: { address: '', lat: 0, lng: 0 },
  pricing: { basePrice: 0, cleaningFee: 0, currency: 'USD' },
  media: [],
};
