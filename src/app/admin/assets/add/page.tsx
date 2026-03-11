'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { useAuth } from '@/hooks/useUnifiedAuth';
import { ArrowLeft, Plus, X, Upload, MapPin, DollarSign, Users, BedDouble, Bath } from 'lucide-react';
import { clsx } from 'clsx';
import Image from 'next/image';

export default function AddAssetPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [images, setImages] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    address: '',
    price_per_night: '',
    capacity: '',
    bedrooms: '',
    beds: '',
    baths: '',
    currency: 'USD'
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleImageUpload = () => {
    // Mock image upload - replace with actual implementation
    const mockImageUrl = `https://images.unsplash.com/photo-${Date.now()}?w=400&h=300&fit=crop`;
    setImages(prev => [...prev, mockImageUrl]);
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Mock API call - replace with actual implementation
      console.log('Creating asset:', { ...formData, images });
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Redirect back to assets page
      router.push('/admin/assets');
    } catch (error) {
      console.error('Error creating asset:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-700">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.back()}
          className="h-10 px-4 border border-white/10"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Assets
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-bnb-cream tracking-tight">Add New Asset</h1>
          <p className="text-sm font-medium text-bnb-silver/40 mt-1">Create a new property or experience</p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Basic Information */}
        <Card variant="glass" className="p-8">
          <h2 className="text-xl font-bold text-bnb-cream mb-6">Basic Information</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <Input
                label="Property Name"
                placeholder="Enter property name"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                required
              />
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-bnb-cream mb-2">
                Description
              </label>
              <textarea
                placeholder="Describe your property"
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                rows={4}
                className="w-full px-4 py-3 bg-bnb-glass/20 border border-bnb-silver/20 rounded-xl text-bnb-cream placeholder:text-bnb-silver/40 outline-none focus:border-bnb-accent focus:ring-2 focus:ring-bnb-accent/20 resize-none"
              />
            </div>
            
            <div className="md:col-span-2">
              <Input
                label="Address"
                placeholder="Enter full address"
                value={formData.address}
                onChange={(e) => handleInputChange('address', e.target.value)}
                leftIcon={MapPin}
                required
              />
            </div>
          </div>
        </Card>

        {/* Pricing and Capacity */}
        <Card variant="glass" className="p-8">
          <h2 className="text-xl font-bold text-bnb-cream mb-6">Pricing & Capacity</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Input
              label="Price per Night"
              placeholder="0.00"
              value={formData.price_per_night}
              onChange={(e) => handleInputChange('price_per_night', e.target.value)}
              leftIcon={DollarSign}
              type="number"
              required
            />
            
            <Input
              label="Guest Capacity"
              placeholder="0"
              value={formData.capacity}
              onChange={(e) => handleInputChange('capacity', e.target.value)}
              leftIcon={Users}
              type="number"
              required
            />
            
            <Input
              label="Bedrooms"
              placeholder="0"
              value={formData.bedrooms}
              onChange={(e) => handleInputChange('bedrooms', e.target.value)}
              leftIcon={BedDouble}
              type="number"
            />
            
            <Input
              label="Bathrooms"
              placeholder="0"
              value={formData.baths}
              onChange={(e) => handleInputChange('baths', e.target.value)}
              leftIcon={Bath}
              type="number"
            />
          </div>
        </Card>

        {/* Images */}
        <Card variant="glass" className="p-8">
          <h2 className="text-xl font-bold text-bnb-cream mb-6">Property Images</h2>
          
          <div className="space-y-6">
            <Button
              type="button"
              variant="outline"
              onClick={handleImageUpload}
              className="h-12 px-6 border-dashed border-white/20"
            >
              <Upload className="w-4 h-4 mr-2" />
              Upload Images
            </Button>
            
            {images.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {images.map((image, index) => (
                  <div key={index} className="relative group">
                    <div className="aspect-[16/9] rounded-xl overflow-hidden">
                      <Image
                        src={image}
                        alt={`Property image ${index + 1}`}
                        width={400}
                        height={300}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeImage(index)}
                      className="absolute top-2 right-2 h-8 w-8 p-0 rounded-full bg-red-500/20 text-red-400 hover:bg-red-500/30 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>

        {/* Actions */}
        <div className="flex justify-end gap-4">
          <Button
            type="button"
            variant="ghost"
            onClick={() => router.back()}
            className="h-12 px-8 border border-white/10"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isLoading}
            className="btn-primary h-12 px-8 gap-2"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Creating Asset...
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                Create Asset
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
