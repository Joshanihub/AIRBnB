import { useState, useEffect } from 'react';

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
  const [data, setData] = useState<WizardData>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : initialData;
    }
    return initialData;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  const updateData = (updates: Partial<WizardData>) => {
    setData(prev => ({ ...prev, ...updates }));
  };

  const nextStep = () => updateData({ step: data.step + 1 });
  const prevStep = () => updateData({ step: Math.max(1, data.step - 1) });

  return { data, updateData, nextStep, prevStep };
};

const initialData: WizardData = {
  type: 'stay',
  step: 1,
  basicInfo: { name: '', description: '', category: 'Entire Home' },
  location: { address: '', lat: 0, lng: 0 },
  pricing: { basePrice: 0, cleaningFee: 0, currency: 'USD' },
  media: [],
};
