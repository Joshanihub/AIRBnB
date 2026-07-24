/**
 * Listing Creation Wizard Component
 * Multi-step wizard for creating property listings
 */

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { Progress } from '@/components/ui/Progress';
import { cn } from '@/lib/utils';

interface WizardStep {
  id: number;
  title: string;
  description: string;
  component: React.ComponentType<any>;
  validation: (data: any) => { isValid: boolean; errors: Record<string, string> };
}

interface WizardState {
  currentStep: number;
  completedSteps: number[];
  formData: Record<number, any>;
  errors: Record<string, string>;
  isCompleted: boolean;
  sessionId: string;
}

interface ListingWizardProps {
  onComplete?: (propertyId: number) => void;
  onCancel?: () => void;
  initialData?: Record<string, any>;
  className?: string;
}

const STEPS: WizardStep[] = [
  {
    id: 1,
    title: 'Basic Information',
    description: 'Tell us about your property',
    component: BasicInfoStep,
    validation: validateBasicInfo
  },
  {
    id: 2,
    title: 'Location',
    description: 'Where is your property located?',
    component: LocationStep,
    validation: validateLocation
  },
  {
    id: 3,
    title: 'Pricing',
    description: 'Set your pricing and fees',
    component: PricingStep,
    validation: validatePricing
  },
  {
    id: 4,
    title: 'Amenities',
    description: 'What amenities do you offer?',
    component: AmenitiesStep,
    validation: validateAmenities
  },
  {
    id: 5,
    title: 'House Rules',
    description: 'Set your house rules and policies',
    component: RulesStep,
    validation: validateRules
  },
  {
    id: 6,
    title: 'Photos',
    description: 'Add photos of your property',
    component: PhotosStep,
    validation: validatePhotos
  },
  {
    id: 7,
    title: 'Calendar',
    description: 'Set your availability calendar',
    component: CalendarStep,
    validation: validateCalendar
  },
  {
    id: 8,
    title: 'Review & Publish',
    description: 'Review your listing and publish',
    component: ReviewStep,
    validation: validateReview
  }
];

// Step Components
function BasicInfoStep({ data, onChange, errors }) {
  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Property Title
        </label>
        <Input
          value={data.title || ''}
          onChange={(e) => onChange('title', e.target.value)}
          placeholder="Enter a descriptive title"
          error={errors.title}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Description
        </label>
        <textarea
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-info focus:border-transparent"
          rows={4}
          value={data.description || ''}
          onChange={(e) => onChange('description', e.target.value)}
          placeholder="Describe your property..."
        />
        {errors.description && (
          <p className="text-error text-sm mt-1">{errors.description}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Property Type
          </label>
          <select
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-info focus:border-transparent"
            value={data.propertyType || ''}
            onChange={(e) => onChange('propertyType', e.target.value)}
          >
            <option value="">Select type</option>
            <option value="APARTMENT">Apartment</option>
            <option value="HOUSE">House</option>
            <option value="VILLA">Villa</option>
            <option value="STUDIO">Studio</option>
            <option value="ROOM">Room</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Year Built
          </label>
          <Input
            type="number"
            value={data.yearBuilt || ''}
            onChange={(e) => onChange('yearBuilt', parseInt(e.target.value))}
            placeholder="Year built"
            min={1900}
            max={new Date().getFullYear()}
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Bedrooms
          </label>
          <Input
            type="number"
            value={data.bedrooms || ''}
            onChange={(e) => onChange('bedrooms', parseInt(e.target.value))}
            placeholder="0"
            min={0}
            max={20}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Bathrooms
          </label>
          <Input
            type="number"
            value={data.bathrooms || ''}
            onChange={(e) => onChange('bathrooms', parseInt(e.target.value))}
            placeholder="1"
            min={1}
            max={20}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Max Guests
          </label>
          <Input
            type="number"
            value={data.maxGuests || ''}
            onChange={(e) => onChange('maxGuests', parseInt(e.target.value))}
            placeholder="1"
            min={1}
            max={50}
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Square Feet
        </label>
        <Input
          type="number"
          value={data.squareFeet || ''}
          onChange={(e) => onChange('squareFeet', parseInt(e.target.value))}
          placeholder="1000"
          min={100}
          max={10000}
        />
      </div>
    </div>
  );
}

function LocationStep({ data, onChange, errors }) {
  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Address
        </label>
        <Input
          value={data.address || ''}
          onChange={(e) => onChange('address', e.target.value)}
          placeholder="Enter your property address"
          error={errors.address}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            City
          </label>
          <Input
            value={data.city || ''}
            onChange={(e) => onChange('city', e.target.value)}
            placeholder="City"
            error={errors.city}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            State
          </label>
          <Input
            value={data.state || ''}
            onChange={(e) => onChange('state', e.target.value)}
            placeholder="State"
            error={errors.state}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Country
          </label>
          <Input
            value={data.country || ''}
            onChange={(e) => onChange('country', e.target.value)}
            placeholder="Country"
            error={errors.country}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Postal Code
          </label>
          <Input
            value={data.postalCode || ''}
            onChange={(e) => onChange('postalCode', e.target.value)}
            placeholder="Postal code"
          />
        </div>
      </div>

      <div className="border-t pt-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Coordinates</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Latitude
            </label>
            <Input
              type="number"
              step="0.000001"
              value={data.coordinates?.lat || ''}
              onChange={(e) => onChange('coordinates', { ...data.coordinates, lat: parseFloat(e.target.value) })}
              placeholder="Latitude"
              min={-90}
              max={90}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Longitude
            </label>
            <Input
              type="number"
              step="0.000001"
              value={data.coordinates?.lng || ''}
              onChange={(e) => onChange('coordinates', { ...data.coordinates, lng: parseFloat(e.target.value) })}
              placeholder="Longitude"
              min={-180}
              max={180}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function PricingStep({ data, onChange, errors }) {
  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Base Price per Night
        </label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
            $
          </span>
          <Input
            type="number"
            value={data.basePrice || ''}
            onChange={(e) => onChange('basePrice', parseFloat(e.target.value))}
            placeholder="100"
            min={0}
            className="pl-8"
            error={errors.basePrice}
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Currency
        </label>
        <select
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-info focus:border-transparent"
          value={data.currency || 'USD'}
          onChange={(e) => onChange('currency', e.target.value)}
        >
          <option value="USD">USD</option>
          <option value="EUR">EUR</option>
          <option value="GBP">GBP</option>
          <option value="JPY">JPY</option>
          <option value="CNY">CNY</option>
          <option value="INR">INR</option>
          <option value="KES">KES</option>
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Price per Extra Guest
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
              $
            </span>
            <Input
              type="number"
              value={data.pricePerExtraGuest || ''}
              onChange={(e) => onChange('pricePerExtraGuest', parseFloat(e.target.value))}
              placeholder="25"
              min={0}
              className="pl-8"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Weekend Surcharge
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
              $
            </span>
            <Input
              type="number"
              value={data.weekendSurcharge || ''}
              onChange={(e) => onChange('weekendSurcharge', parseFloat(e.target.value))}
              placeholder="50"
              min={0}
              className="pl-8"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Cleaning Fee
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
              $
            </span>
            <Input
              type="number"
              value={data.cleaningFee || ''}
              onChange={(e) => onChange('cleaningFee', parseFloat(e.target.value))}
              placeholder="50"
              min={0}
              className="pl-8"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Security Deposit
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
              $
            </span>
            <Input
              type="number"
              value={data.securityDeposit || ''}
              onChange={(e) => onChange('securityDeposit', parseFloat(e.target.value))}
              placeholder="200"
              min={0}
              className="pl-8"
            />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center">
          <input
            type="checkbox"
            id="instantBook"
            checked={data.instantBookEnabled || false}
            onChange={(e) => onChange('instantBookEnabled', e.target.checked)}
            className="h-4 w-4 text-info-dark focus:ring-info border-gray-300 rounded"
          />
          <label htmlFor="instantBook" className="ml-2 block text-sm text-gray-900">
            Enable Instant Booking
          </label>
        </div>

        <div className="flex items-center">
          <input
            type="checkbox"
            id="smartPricing"
            checked={data.smartPricingEnabled !== false}
            onChange={(e) => onChange('smartPricingEnabled', e.target.checked)}
            className="h-4 w-4 text-info-dark focus:ring-info border-gray-300 rounded"
          />
          <label htmlFor="smartPricing" className="ml-2 block text-sm text-gray-900">
            Enable Smart Pricing
          </label>
        </div>
      </div>
    </div>
  );
}

function AmenitiesStep({ data, onChange, errors }) {
  const amenities = [
    { id: 'wifi', name: 'WiFi', category: 'essential' },
    { id: 'pool', name: 'Pool', category: 'essential' },
    { id: 'kitchen', name: 'Kitchen', category: 'essential' },
    { id: 'parking', name: 'Parking', category: 'convenience' },
    { id: 'ac', name: 'Air Conditioning', category: 'essential' },
    { id: 'heating', name: 'Heating', category: 'convenience' },
    { id: 'tv', name: 'TV', category: 'convenience' },
    { id: 'washer', name: 'Washer', category: 'convenience' },
    { id: 'workspace', name: 'Workspace', category: 'unique' },
    { id: 'gym', name: 'Gym', category: 'unique' },
    { id: 'fire_extinguisher', name: 'Fire Extinguisher', category: 'safety' },
    { id: 'carbon_monoxide_detector', name: 'Carbon Monoxide Detector', category: 'safety' },
    { id: 'security_system', name: 'Security System', category: 'safety' },
    { id: 'pet_friendly', name: 'Pet Friendly', category: 'accessibility' }
  ];

  const categories = ['essential', 'convenience', 'unique', 'safety', 'accessibility'];

  const handleAmenityToggle = (amenityId: string) => {
    const currentAmenities = data.amenities || [];
    const newAmenities = currentAmenities.includes(amenityId)
      ? currentAmenities.filter(id => id !== amenityId)
      : [...currentAmenities, amenityId];
    onChange('amenities', newAmenities);
  };

  return (
    <div className="space-y-6">
      {categories.map(category => (
        <div key={category}>
          <h3 className="text-lg font-medium text-gray-900 capitalize mb-4">
            {category === 'essential' ? 'Essential Amenities' : 
             category === 'convenience' ? 'Convenience' :
             category === 'unique' ? 'Unique Features' :
             category === 'safety' ? 'Safety Features' :
             'Accessibility'}
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {amenities
              .filter(amenity => amenity.category === category)
              .map(amenity => (
                <label
                  key={amenity.id}
                  className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 p-2 rounded"
                >
                  <input
                    type="checkbox"
                    checked={(data.amenities || []).includes(amenity.id)}
                    onChange={() => handleAmenityToggle(amenity.id)}
                    className="h-4 w-4 text-info-dark focus:ring-info border-gray-300 rounded"
                  />
                  <span className="text-sm text-gray-900">{amenity.name}</span>
                </label>
              ))}
          </div>
        </div>
      ))}

      <div className="space-y-4">
        <div className="flex items-center">
          <input
            type="checkbox"
            id="petFriendly"
            checked={data.petFriendly || false}
            onChange={(e) => onChange('petFriendly', e.target.checked)}
            className="h-4 w-4 text-info-dark focus:ring-info border-gray-300 rounded"
          />
          <label htmlFor="petFriendly" className="ml-2 block text-sm text-gray-900">
            Pet Friendly
          </label>
        </div>

        <div className="flex items-center">
          <input
            type="checkbox"
            id="smokingAllowed"
            checked={data.smokingAllowed !== false}
            onChange={(e) => onChange('smokingAllowed', e.target.checked)}
            className="h-4 w-4 text-info-dark focus:ring-info border-gray-300 rounded"
          />
          <label htmlFor="smokingAllowed" className="ml-2 block text-sm text-gray-900">
            Smoking Allowed
          </label>
        </div>

        <div className="flex items-center">
          <input
            type="checkbox"
            id="partiesAllowed"
            checked={data.partiesAllowed || false}
            onChange={(e) => onChange('partiesAllowed', e.target.checked)}
            className="h-4 w-4 text-info-dark focus:ring-info border-gray-300 rounded"
          />
          <label htmlFor="partiesAllowed" className="ml-2 block text-sm text-gray-900">
            Parties Allowed
          </label>
        </div>
      </div>
    </div>
  );
}

function RulesStep({ data, onChange, errors }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Check-in Time
          </label>
          <Input
            value={data.checkInTime || ''}
            onChange={(e) => onChange('checkInTime', e.target.value)}
            placeholder="15:00"
            pattern="^([0-2]?[0-9]:[0-5])$"
            error={errors.checkInTime}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Check-Out Time
          </label>
          <Input
            value={data.checkOutTime || ''}
            onChange={(e) => onChange('checkOutTime', e.target.value)}
            placeholder="11:00"
            pattern="^([0-2]?[0-9]:[0-5])$"
            error={errors.checkOutTime}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Minimum Stay (nights)
          </label>
          <Input
            type="number"
            value={data.minStay || ''}
            onChange={(e) => onChange('minStay', parseInt(e.target.value))}
            placeholder="1"
            min={1}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Maximum Stay (nights)
          </label>
          <Input
            type="number"
            value={data.maxStay || ''}
            onChange={(e) => onChange('maxStay', parseInt(e.target.value))}
            placeholder="30"
            min={1}
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Cancellation Policy
        </label>
        <select
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-info focus:border-transparent"
          value={data.cancellationPolicy || ''}
          onChange={(e) => onChange('cancellationPolicy', e.target.value)}
        >
          <option value="flexible">Flexible</option>
          <option value="moderate">Moderate</option>
          <option value="strict">Strict</option>
          <option value="super_strict">Super Strict</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          House Rules
        </label>
        <div className="space-y-2">
          {['No smoking', 'No parties', 'Quiet hours after 10 PM', 'No pets', 'No shoes inside', 'No unregistered guests'].map(rule => (
            <label key={rule} className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={(data.houseRules || []).includes(rule)}
                onChange={(e) => {
                  const currentRules = data.houseRules || [];
                  const newRules = e.target.checked
                    ? [...currentRules, rule]
                    : currentRules.filter(r => r !== rule);
                  onChange('houseRules', newRules);
                }}
                className="h-4 w-4 text-info-dark focus:ring-info border-gray-300 rounded"
              />
              <span className="text-sm text-gray-900">{rule}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Special Instructions
        </label>
        <textarea
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-info focus:border-transparent"
          rows={3}
          value={data.specialInstructions || ''}
          onChange={(e) => onChange('specialInstructions', e.target.value)}
          placeholder="Any special instructions for guests..."
        />
      </div>
    </div>
  );
}

function PhotosStep({ data, onChange, errors }) {
  const [isUploading, setIsUploading] = useState(false);

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    try {
      // In a real implementation, this would upload to a storage service
      const uploadedImages = Array.from(files).map((file, index) => ({
        url: URL.createObjectURL(file),
        filename: file.name,
        size: file.size,
        isPrimary: index === 0
      }));

      const currentImages = data.images || [];
      onChange('images', [...currentImages, ...uploadedImages]);
    } catch (error) {
      console.error('Upload failed:', error);
    } finally {
      setIsUploading(false);
    }
  };

  const removeImage = (index: number) => {
    const currentImages = data.images || [];
    const newImages = currentImages.filter((_, i) => i !== index);
    onChange('images', newImages);
  };

  const setPrimaryImage = (index: number) => {
    const currentImages = data.images || [];
    const newImages = currentImages.map((img, i) => ({
      ...img,
      isPrimary: i === index
    }));
    onChange('images', newImages);
  };

  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Upload Photos
        </label>
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
            id="image-upload"
          />
          <label
            htmlFor="image-upload"
            className="cursor-pointer inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            {isUploading ? 'Uploading...' : 'Choose Files'}
          </label>
          <p className="text-xs text-gray-500 mt-2">
            JPG, PNG, GIF up to 10MB each. Minimum 5 photos required.
          </p>
        </div>
      </div>

      {(data.images || []).length > 0 && (
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Uploaded Photos ({(data.images || []).length}/5 minimum)
          </h3>
          <div className="grid grid-cols-3 gap-4">
            {(data.images || []).map((image, index) => (
              <div key={index} className="relative">
                <img
                  src={image.url}
                  alt={`Property photo ${index + 1}`}
                  className="w-full h-32 object-cover rounded-lg"
                />
                {image.isPrimary && (
                  <Badge className="absolute top-2 left-2" variant="secondary">
                    Primary
                  </Badge>
                )}
                <div className="absolute top-2 right-2 flex space-x-1">
                  <button
                    onClick={() => setPrimaryImage(index)}
                    className="p-1 bg-white rounded-full shadow-md hover:bg-gray-100"
                    title="Set as primary"
                  >
                    <svg className="w-4 h-4 text-info-dark" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.321.732-.321 1.032 0l6.076 6.076a1.125 1.125 0 010 1.595L10.08 15.95a1.125 1.125 0 01-1.595 0L5.409 10.876a1.125 1.125 0 00-1.595 0L3.037 7.093a1.125 1.125 0 010 1.595l6.076 6.076a1.125 1.125 0 001.595 0z"/>
                    </svg>
                  </button>
                  <button
                    onClick={() => removeImage(index)}
                    className="p-1 bg-white rounded-full shadow-md hover:bg-gray-100"
                    title="Remove"
                  >
                    <svg className="w-4 h-4 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"/>
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {(data.images || []).length < 5 && (
        <Alert variant="warning">
          Please upload at least 5 photos to continue.
        </Alert>
      )}
    </div>
  );
}

function CalendarStep({ data, onChange, errors }) {
  const availabilityWindows = data.availabilityWindows || [{ startDate: '', endDate: '' }];
  const blockedDates = data.blockedDates || [''];
  const seasonalPrices = data.seasonalPrices || [{ name: '', startDate: '', endDate: '', price: '' }];

  const updateAvailabilityWindow = (index: number, field: 'startDate' | 'endDate', value: string) => {
    const nextWindows = availabilityWindows.map((window, windowIndex) =>
      windowIndex === index ? { ...window, [field]: value } : window
    );
    onChange('availabilityWindows', nextWindows);
  };

  const updateBlockedDate = (index: number, value: string) => {
    const nextDates = blockedDates.map((date, dateIndex) => dateIndex === index ? value : date);
    onChange('blockedDates', nextDates);
  };

  const updateSeasonalPrice = (index: number, field: 'name' | 'startDate' | 'endDate' | 'price', value: string) => {
    const nextPrices = seasonalPrices.map((season, seasonIndex) =>
      seasonIndex === index ? { ...season, [field]: value } : season
    );
    onChange('seasonalPrices', nextPrices);
  };

  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Availability Windows
        </label>
        <p className="text-sm text-gray-500 mb-4">
          Add date ranges when your property is available for booking.
        </p>
        <div className="space-y-3 border rounded-lg p-4">
          {availabilityWindows.map((window, index) => (
            <div key={index} className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-3 items-end">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Start date</label>
                <Input
                  type="date"
                  value={window.startDate}
                  onChange={(event) => updateAvailabilityWindow(index, 'startDate', event.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">End date</label>
                <Input
                  type="date"
                  value={window.endDate}
                  onChange={(event) => updateAvailabilityWindow(index, 'endDate', event.target.value)}
                />
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onChange('availabilityWindows', availabilityWindows.filter((_, itemIndex) => itemIndex !== index))}
                disabled={availabilityWindows.length === 1}
              >
                Remove
              </Button>
            </div>
          ))}
          <Button
            variant="outline"
            size="sm"
            onClick={() => onChange('availabilityWindows', [...availabilityWindows, { startDate: '', endDate: '' }])}
          >
            Add availability window
          </Button>
          {errors.availableDates && <p className="text-error text-sm">{errors.availableDates}</p>}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Blocked Dates
        </label>
        <p className="text-sm text-gray-500 mb-4">
          Select dates when your property is not available.
        </p>
        <div className="space-y-3 border rounded-lg p-4">
          {blockedDates.map((date, index) => (
            <div key={index} className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-3 items-end">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Blocked date</label>
                <Input
                  type="date"
                  value={date}
                  onChange={(event) => updateBlockedDate(index, event.target.value)}
                />
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onChange('blockedDates', blockedDates.filter((_, itemIndex) => itemIndex !== index))}
                disabled={blockedDates.length === 1}
              >
                Remove
              </Button>
            </div>
          ))}
          <Button
            variant="outline"
            size="sm"
            onClick={() => onChange('blockedDates', [...blockedDates, ''])}
          >
            Add blocked date
          </Button>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Seasonal Pricing
        </label>
        <p className="text-sm text-gray-500 mb-4">
          Set different pricing for peak seasons.
        </p>
        <div className="space-y-3 border rounded-lg p-4">
          {seasonalPrices.map((season, index) => (
            <div key={index} className="grid grid-cols-1 md:grid-cols-[1.2fr_1fr_1fr_1fr_auto] gap-3 items-end">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Season name</label>
                <Input
                  value={season.name}
                  onChange={(event) => updateSeasonalPrice(index, 'name', event.target.value)}
                  placeholder="High season"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Start date</label>
                <Input
                  type="date"
                  value={season.startDate}
                  onChange={(event) => updateSeasonalPrice(index, 'startDate', event.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">End date</label>
                <Input
                  type="date"
                  value={season.endDate}
                  onChange={(event) => updateSeasonalPrice(index, 'endDate', event.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Nightly price</label>
                <Input
                  type="number"
                  min={0}
                  value={season.price}
                  onChange={(event) => updateSeasonalPrice(index, 'price', event.target.value)}
                  placeholder="150"
                />
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onChange('seasonalPrices', seasonalPrices.filter((_, itemIndex) => itemIndex !== index))}
                disabled={seasonalPrices.length === 1}
              >
                Remove
              </Button>
            </div>
          ))}
          <Button
            variant="outline"
            size="sm"
            onClick={() => onChange('seasonalPrices', [...seasonalPrices, { name: '', startDate: '', endDate: '', price: '' }])}
          >
            Add seasonal price
          </Button>
        </div>
      </div>
    </div>
  );
}

function ReviewStep({ data, onChange, errors }) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Review Your Listing
        </h3>
        <div className="bg-gray-50 rounded-lg p-6">
          <div className="grid grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-900">Basic Information</h4>
              <div className="mt-2 space-y-1 text-sm">
                <p><strong>Title:</strong> {data.title || 'Not provided'}</p>
                <p><strong>Type:</strong> {data.propertyType || 'Not selected'}</p>
                <p><strong>Bedrooms:</strong> {data.bedrooms || 0}</p>
                <p><strong>Bathrooms:</strong> {data.bathrooms || 0}</p>
                <p><strong>Max Guests:</strong> {data.maxGuests || 0}</p>
              </div>
            </div>

            <div>
              <h4 className="font-medium text-gray-900">Location</h4>
              <div className="mt-2 space-y-1 text-sm">
                <p><strong>Address:</strong> {data.address || 'Not provided'}</p>
                <p><strong>City:</strong> {data.city || 'Not provided'}</p>
                <p><strong>Country:</strong> {data.country || 'Not provided'}</p>
              </div>
            </div>

            <div>
              <h4 className="font-medium text-gray-900">Pricing</h4>
              <div className="mt-2 space-y-1 text-sm">
                <p><strong>Base Price:</strong> ${data.basePrice || 0}/{data.currency || 'USD'}</p>
                <p><strong>Cleaning Fee:</strong> ${data.cleaningFee || 0}</p>
                <p><strong>Security Deposit:</strong> ${data.securityDeposit || 0}</p>
              </div>
            </div>

            <div>
              <h4 className="font-medium text-gray-900">Amenities</h4>
              <div className="mt-2 text-sm">
                <p>{(data.amenities || []).length} amenities selected</p>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <h4 className="font-medium text-gray-900">Photos</h4>
            <div className="mt-2 text-sm">
              <p>{(data.images || []).length} photos uploaded</p>
              {(data.images || []).length < 5 && (
                <p className="text-error">At least 5 photos are required</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center">
          <input
            type="checkbox"
            id="instantBook"
            checked={data.instantBookEnabled || false}
            onChange={(e) => onChange('instantBookEnabled', e.target.checked)}
            className="h-4 w-4 text-info-dark focus:ring-info border-gray-300 rounded"
          />
          <label htmlFor="instantBook" className="ml-2 block text-sm text-gray-900">
            Enable Instant Booking
          </label>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Response Time
          </label>
          <select
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-info focus:border-transparent"
            value={data.responseTime || ''}
            onChange={(e) => onChange('responseTime', e.target.value)}
          >
            <option value="">Select response time</option>
            <option value="within_1_hour">Within 1 hour</option>
            <option value="within_2_hours">Within 2 hours</option>
            <option value="within_12_hours">Within 12 hours</option>
            <option value="within_24_hours">Within 24 hours</option>
            <option value="more_than_24_hours">More than 24 hours</option>
          </select>
        </div>
      </div>
    </div>
  );
}

// Validation functions
function validateBasicInfo(data: any) {
  const errors: Record<string, string> = {};
  
  if (!data.title || data.title.trim().length < 1) {
    errors.title = 'Title is required';
  }
  
  if (!data.description || data.description.length < 10) {
    errors.description = 'Description must be at least 10 characters';
  }
  
  if (!data.propertyType) {
    errors.propertyType = 'Property type is required';
  }
  
  if (data.bedrooms < 0 || data.bedrooms > 20) {
    errors.bedrooms = 'Bedrooms must be between 0 and 20';
  }
  
  if (data.bathrooms < 1 || data.bathrooms > 20) {
    errors.bathrooms = 'Bathrooms must be between 1 and 20';
  }
  
  if (data.maxGuests < 1 || data.maxGuests > 50) {
    errors.maxGuests = 'Max guests must be between 1 and 50';
  }
  
  if (data.squareFeet < 100 || data.squareFeet > 10000) {
    errors.squareFeet = 'Square feet must be between 100 and 10000';
  }
  
  if (data.yearBuilt < 1900 || data.yearBuilt > new Date().getFullYear()) {
    errors.yearBuilt = 'Year built must be valid';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

function validateLocation(data: any) {
  const errors: Record<string, string> = {};
  
  if (!data.address || data.address.trim().length < 5) {
    errors.address = 'Address is required';
  }
  
  if (!data.city || data.city.trim().length < 2) {
    errors.city = 'City is required';
  }
  
  if (!data.state || data.state.trim().length < 2) {
    errors.state = 'State is required';
  }
  
  if (!data.country || data.country.trim().length < 2) {
    errors.country = 'Country is required';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

function validatePricing(data: any) {
  const errors: Record<string, string> = {};
  
  if (data.basePrice < 0) {
    errors.basePrice = 'Base price must be positive';
  }
  
  if (data.pricePerExtraGuest < 0) {
    errors.pricePerExtraGuest = 'Price per extra guest must be positive';
  }
  
  if (data.weekendSurcharge < 0) {
    errors.weekendSurcharge = 'Weekend surcharge must be positive';
  }
  
  if (data.cleaningFee < 0) {
    errors.cleaningFee = 'Cleaning fee must be positive';
  }
  
  if (data.securityDeposit < 0) {
    errors.securityDeposit = 'Security deposit must be positive';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

function validateAmenities(data: any) {
  // Amenities are optional, so always valid
  return {
    isValid: true,
    errors: {}
  };
}

function validateRules(data: any) {
  const errors: Record<string, string> = {};
  
  if (!data.checkInTime || !/^([0-2]?[0-9]:[0-5])$/.test(data.checkInTime)) {
    errors.checkInTime = 'Check-in time must be valid (HH:MM format)';
  }
  
  if (!data.checkOutTime || !/^([0-2]?[0-9]:[0-5])$/.test(data.checkOutTime)) {
    errors.checkOutTime = 'Check-out time must be valid (HH:MM format)';
  }
  
  if (data.minStay < 1) {
    errors.minStay = 'Minimum stay must be at least 1 night';
  }
  
  if (data.maxStay < 1) {
    errors.maxStay = 'Maximum stay must be at least 1 night';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

function validatePhotos(data: any) {
  const errors: Record<string, string> = {};
  
  if (!data.images || data.images.length < 5) {
    errors.images = 'At least 5 photos are required';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

function validateCalendar(data: any) {
  const errors: Record<string, string> = {};
  const availabilityWindows = data.availabilityWindows || [];
  const hasLegacyAvailableDates = Array.isArray(data.availableDates) && data.availableDates.length > 0;
  const hasAvailabilityWindow = availabilityWindows.some((window: any) => window.startDate && window.endDate);
  
  if (!hasLegacyAvailableDates && !hasAvailabilityWindow) {
    errors.availableDates = 'Add at least one availability window';
  }

  availabilityWindows.forEach((window: any, index: number) => {
    if (window.startDate && window.endDate && window.endDate < window.startDate) {
      errors[`availabilityWindow${index}`] = 'Availability end date must be after the start date';
    }
  });

  (data.seasonalPrices || []).forEach((season: any, index: number) => {
    const hasSeasonData = season.name || season.startDate || season.endDate || season.price;

    if (hasSeasonData && (!season.name || !season.startDate || !season.endDate || !season.price)) {
      errors[`seasonalPrice${index}`] = 'Complete every seasonal pricing field or remove the row';
    }

    if (season.startDate && season.endDate && season.endDate < season.startDate) {
      errors[`seasonalPriceRange${index}`] = 'Seasonal price end date must be after the start date';
    }

    if (season.price && Number(season.price) <= 0) {
      errors[`seasonalPriceAmount${index}`] = 'Seasonal price must be greater than zero';
    }
  });

  (data.blockedDates || []).forEach((date: string, index: number) => {
    if (date && availabilityWindows.length > 0) {
      const isInsideAvailability = availabilityWindows.some((window: any) =>
        window.startDate && window.endDate && date >= window.startDate && date <= window.endDate
      );

      if (!isInsideAvailability) {
        errors[`blockedDate${index}`] = 'Blocked dates must fall inside an availability window';
      }
    }
  });

  if (Object.keys(errors).length > 0 && !errors.availableDates) {
    errors.availableDates = 'Review availability, blocked dates, and seasonal pricing';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

function validateReview(data: any) {
  // Review step has optional fields
  return {
    isValid: true,
    errors: {}
  };
}

export function ListingWizard({ onComplete, onCancel, initialData, className }: ListingWizardProps) {
  const [wizardState, setWizardState] = useState<WizardState>({
    currentStep: 1,
    completedSteps: [],
    formData: {},
    errors: {},
    isCompleted: false,
    sessionId: ''
  });

  // Initialize wizard
  useEffect(() => {
    const initializeWizard = async () => {
      try {
        const response = await fetch('/api/v1/listing-wizard/initialize', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        
        if (response.ok) {
          const result = await response.json();
          setWizardState(prev => ({
            ...prev,
            sessionId: result.data.sessionId
          }));
        }
      } catch (error) {
        console.error('Failed to initialize wizard:', error);
      }
    };

    initializeWizard();
  }, []);

  const currentStepData = STEPS.find(step => step.id === wizardState.currentStep);
  const CurrentStepComponent = currentStepData?.component;

  const handleStepDataChange = useCallback((field: string, value: any) => {
    setWizardState(prev => ({
      ...prev,
      formData: {
        ...prev.formData,
        [prev.currentStep]: {
          ...prev.formData[prev.currentStep],
          [field]: value
        }
      }
    }));
  }, []);

  const validateCurrentStep = useCallback(async () => {
    const stepData = wizardState.formData[wizardState.currentStep];
    const validation = currentStepData?.validation(stepData);
    
    if (!validation) {
      return { isValid: true, errors: {} };
    }
    
    return validation;
  }, [wizardState.currentStep, wizardState.formData, currentStepData]);

  const handleNextStep = useCallback(async () => {
    const validation = await validateCurrentStep();
    
    if (!validation.isValid) {
      setWizardState(prev => ({
        ...prev,
        errors: validation.errors
      }));
      return;
    }

    try {
      const response = await fetch(`/api/v1/listing-wizard/${wizardState.sessionId}/next`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const result = await response.json();
        setWizardState(prev => ({
          ...prev,
          currentStep: result.data.currentStep,
          completedSteps: result.data.completedSteps,
          errors: {}
        }));
      } else {
        const error = await response.json();
        throw new Error(error.error);
      }
    } catch (error) {
      console.error('Failed to move to next step:', error);
    }
  }, [wizardState.sessionId, validateCurrentStep]);

  const handlePreviousStep = useCallback(async () => {
    try {
      const response = await fetch(`/api/v1/listing-wizard/${wizardState.sessionId}/previous`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const result = await response.json();
        setWizardState(prev => ({
          ...prev,
          currentStep: result.data.currentStep,
          completedSteps: result.data.completedSteps,
          errors: {}
        }));
      }
    } catch (error) {
      console.error('Failed to move to previous step:', error);
    }
  }, [wizardState.sessionId]);

  const handleCompleteWizard = useCallback(async () => {
    try {
      const response = await fetch(`/api/v1/listing-wizard/${wizardState.sessionId}/complete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const result = await response.json();
        onComplete?.(result.data.property.id);
      } else {
        const error = await response.json();
        throw new Error(error.error);
      }
    } catch (error) {
      console.error('Failed to complete wizard:', error);
    }
  }, [wizardState.sessionId, onComplete]);

  const progressPercentage = Math.round((wizardState.completedSteps.length / STEPS.length) * 100);

  return (
    <div className={cn('w-full max-w-4xl mx-auto p-6', className)}>
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-gray-900">
            Create New Listing
          </h2>
          <Button variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        </div>
        
        <div className="mb-6">
          <Progress value={progressPercentage} className="w-full" />
          <div className="flex justify-between mt-2 text-sm text-gray-600">
            <span>Step {wizardState.currentStep} of {STEPS.length}</span>
            <span>{progressPercentage}% Complete</span>
          </div>
        </div>

        <div className="flex items-center space-x-2 mb-6">
          {STEPS.map((step, index) => (
            <div
              key={step.id}
              className={cn(
                'flex-1 h-2 rounded-full',
                index < wizardState.currentStep
                  ? 'bg-info-dark'
                  : index === wizardState.currentStep
                  ? 'bg-info'
                  : 'bg-gray-200'
              )}
            />
          ))}
        </div>

        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            {STEPS.map((step, index) => (
              <div
                key={step.id}
                className={cn(
                  'text-sm',
                  index < wizardState.currentStep
                    ? 'text-info-dark font-medium'
                    : index === wizardState.currentStep
                    ? 'text-info font-medium'
                    : 'text-gray-500'
                )}
              >
                {step.title}
              </div>
            ))}
          </div>
        </div>
      </div>

      <Card className="p-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={wizardState.currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <div className="mb-6">
              <h3 className="text-lg font-medium text-gray-900">
                {currentStepData?.title}
              </h3>
              <p className="text-sm text-gray-600">
                {currentStepData?.description}
              </p>
            </div>

            {CurrentStepComponent && (
              <CurrentStepComponent
                data={wizardState.formData[wizardState.currentStep] || {}}
                onChange={handleStepDataChange}
                errors={wizardState.errors}
              />
            )}

            {Object.keys(wizardState.errors).length > 0 && (
              <Alert variant="error" className="mt-6">
                Please fix the following errors:
                <ul className="mt-2 list-disc list-inside">
                  {Object.entries(wizardState.errors).map(([field, error]) => (
                    <li key={field}>{error}</li>
                  ))}
                </ul>
              </Alert>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="flex justify-between mt-8">
          <Button
            variant="outline"
            onClick={handlePreviousStep}
            disabled={wizardState.currentStep === 1}
          >
            Previous
          </Button>

          {wizardState.currentStep === STEPS.length ? (
            <Button onClick={handleCompleteWizard}>
              Complete & Publish
            </Button>
          ) : (
            <Button onClick={handleNextStep}>
              Next
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}

export default ListingWizard;
