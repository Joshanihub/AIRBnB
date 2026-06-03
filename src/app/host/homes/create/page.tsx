'use client';

import React, { useRef } from 'react';
import { useHostingWizard, TOTAL_STEPS, AVAILABLE_AMENITIES } from '@/hooks/useHostingWizard';
import { Button } from '@/components/ui/Button';
import { CloudinaryUpload } from '@/components/ui/CloudinaryUpload';
import { CloudinaryImage } from '@/components/ui/CloudinaryImage';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, MapPin, Users, Star, Camera, DollarSign, Plus, Minus, X, Upload, Check, ArrowLeft, ShieldCheck, Calendar } from 'lucide-react';

const STEP_LABELS = [
  'Property Type',
  'Description',
  'Location',
  'Capacity',
  'Amenities & Photos',
  'Pricing',
  'Security & Rules',
  'Availability'
];

const PROPERTY_TYPES = ['Entire Home', 'Private Room', 'Shared Room', 'Apartment', 'Villa', 'Cabin', 'Cottage', 'Studio'];

function Counter({ label, value, min = 0, onChange }: {
  label: string; value: number; min?: number; onChange: (v: number) => void;
}) {
  return (
    <div className="flex items-center justify-between py-4 border-b border-bnb-silver/10 last:border-0">
      <span className="font-semibold text-bnb-cream text-sm">{label}</span>
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => onChange(Math.max(min, value - 1))}
          className="w-9 h-9 rounded-full border border-bnb-silver/20 flex items-center justify-center text-bnb-silver hover:border-bnb-accent hover:text-bnb-accent transition-all disabled:opacity-30"
          disabled={value <= min}
        >
          <Minus className="w-4 h-4" />
        </button>
        <span className="w-8 text-center font-bold text-lg text-bnb-cream">{value}</span>
        <button
          type="button"
          onClick={() => onChange(value + 1)}
          className="w-9 h-9 rounded-full border border-bnb-silver/20 flex items-center justify-center text-bnb-silver hover:border-bnb-accent hover:text-bnb-accent transition-all"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export default function CreateHomeListing() {
  const { data, updateData, nextStep, prevStep, toggleAmenity, submitProperty, isSubmitting } = useHostingWizard();

  const handleCloudinaryUpload = (url: string, publicId: string) => {
    // Convert Cloudinary URL to the format expected by the form
    updateData({ 
      media: [...data.media, { 
        url, 
        publicId,
        category: 'general' // Default category for uploaded images
      }]
    });
  };

  const removeImage = (idx: number) => {
    const updated = data.media.filter((_, i) => i !== idx);
    updateData({ media: updated });
  };

  const inputClass = "w-full px-4 py-3.5 bg-bnb-silver/5 border border-bnb-silver/20 rounded-xl text-bnb-cream placeholder:text-bnb-silver/40 outline-none focus:border-bnb-accent transition-colors text-sm";
  const labelClass = "block text-xs font-bold text-bnb-silver/60 uppercase tracking-widest mb-2";

  const renderStep = () => {
    switch (data.step) {
      case 1:
        return (
          <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-bnb-accent/15 flex items-center justify-center">
                <Home className="w-5 h-5 text-bnb-accent" />
              </div>
              <h2 className="text-2xl font-bold text-bnb-cream">What kind of place will you host?</h2>
            </div>
            <p className="text-bnb-silver/60 text-sm">Choose the type that best describes your property.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PROPERTY_TYPES.map((type) => (
                <button
                  key={type}
                  onClick={() => updateData({ basicInfo: { ...data.basicInfo, category: type } })}
                  className={`p-5 text-left border-2 rounded-2xl transition-all font-semibold text-sm flex items-center gap-3 ${
                    data.basicInfo.category === type
                      ? 'border-bnb-accent bg-bnb-accent/10 text-bnb-accent'
                      : 'border-bnb-silver/15 hover:border-bnb-accent/50 text-bnb-silver/80 hover:text-bnb-cream bg-bnb-silver/5'
                  }`}
                >
                  {data.basicInfo.category === type && <Check className="w-4 h-4 shrink-0" />}
                  {type}
                </button>
              ))}
            </div>
          </motion.div>
        );

      case 2:
        return (
          <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
            <h2 className="text-2xl font-bold text-bnb-cream">Tell us about your space</h2>
            <div>
              <label className={labelClass}>Listing Title *</label>
              <input
                type="text"
                className={inputClass}
                placeholder="e.g. Modern Villa with Infinity Pool"
                value={data.basicInfo.name}
                onChange={(e) => updateData({ basicInfo: { ...data.basicInfo, name: e.target.value } })}
              />
            </div>
            <div>
              <label className={labelClass}>Description *</label>
              <textarea
                rows={6}
                className={`${inputClass} resize-none`}
                placeholder="Describe what makes your place special — the vibe, key features, nearby attractions…"
                value={data.basicInfo.description}
                onChange={(e) => updateData({ basicInfo: { ...data.basicInfo, description: e.target.value } })}
              />
              <p className="text-xs text-bnb-silver/40 mt-1.5">{data.basicInfo.description.length}/500 characters</p>
            </div>
          </motion.div>
        );

      case 3:
        return (
          <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-bnb-accent/15 flex items-center justify-center">
                <MapPin className="w-5 h-5 text-bnb-accent" />
              </div>
              <h2 className="text-2xl font-bold text-bnb-cream">Where is your property?</h2>
            </div>
            <p className="text-bnb-silver/60 text-sm">Your full address is only shared with guests after a confirmed booking.</p>
            <div>
              <label className={labelClass}>Street Address *</label>
              <input
                type="text"
                className={inputClass}
                placeholder="123 Sunset Boulevard"
                value={data.location.address}
                onChange={(e) => updateData({ location: { ...data.location, address: e.target.value } })}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>City *</label>
                <input
                  type="text"
                  className={inputClass}
                  placeholder="Nairobi"
                  value={data.location.city}
                  onChange={(e) => updateData({ location: { ...data.location, city: e.target.value } })}
                />
              </div>
              <div>
                <label className={labelClass}>Country *</label>
                <select
                  className={inputClass}
                  value={data.location.country}
                  onChange={(e) => updateData({ location: { ...data.location, country: e.target.value } })}
                >
                  {['Kenya', 'Uganda', 'Tanzania', 'Rwanda', 'Ethiopia', 'South Africa', 'Nigeria', 'Ghana', 'Egypt', 'Morocco', 'Other'].map((c) => (
                    <option key={c} value={c} className="bg-bnb-dark">{c}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex items-start gap-3 p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
              <MapPin className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
              <p className="text-sm text-blue-300">
                <strong>Optional:</strong> For better map accuracy, you can add GPS coordinates after publishing by editing your listing.
              </p>
            </div>
          </motion.div>
        );

      case 4:
        return (
          <motion.div key="step4" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-bnb-accent/15 flex items-center justify-center">
                <Users className="w-5 h-5 text-bnb-accent" />
              </div>
              <h2 className="text-2xl font-bold text-bnb-cream">How many guests can you host?</h2>
            </div>
            <p className="text-bnb-silver/60 text-sm">This determines how many people can book your space at once.</p>
            <div className="border border-bnb-silver/15 rounded-2xl p-5 bg-bnb-silver/5 space-y-1">
              <Counter label="Guests" value={data.capacity.guests} min={1} onChange={(v) => updateData({ capacity: { ...data.capacity, guests: v } })} />
              <Counter label="Bedrooms" value={data.capacity.bedrooms} min={0} onChange={(v) => updateData({ capacity: { ...data.capacity, bedrooms: v } })} />
              <Counter label="Beds" value={data.capacity.beds} min={1} onChange={(v) => updateData({ capacity: { ...data.capacity, beds: v } })} />
              <Counter label="Bathrooms" value={data.capacity.baths} min={1} onChange={(v) => updateData({ capacity: { ...data.capacity, baths: v } })} />
            </div>
          </motion.div>
        );

      case 5:
        return (
          <motion.div key="step5" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
            <div>
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-bnb-accent/15 flex items-center justify-center">
                  <Star className="w-5 h-5 text-bnb-accent" />
                </div>
                <h2 className="text-xl font-bold text-bnb-cream">What amenities do you offer?</h2>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5">
                {AVAILABLE_AMENITIES.map((amenity) => {
                  const selected = data.amenities.includes(amenity);
                  return (
                    <button
                      key={amenity}
                      type="button"
                      onClick={() => toggleAmenity(amenity)}
                      className={`p-3 text-xs font-semibold border-2 rounded-xl text-left transition-all flex items-center gap-2 ${
                        selected
                          ? 'border-bnb-accent bg-bnb-accent/10 text-bnb-accent'
                          : 'border-bnb-silver/15 hover:border-bnb-accent/50 text-bnb-silver/70 hover:text-bnb-cream bg-bnb-silver/5'
                      }`}
                    >
                      {selected && <Check className="w-3 h-3 shrink-0" />}
                      {amenity}
                    </button>
                  );
                })}
              </div>
              {data.amenities.length > 0 && (
                <p className="text-sm text-bnb-accent font-semibold mt-3">
                  {data.amenities.length} amenit{data.amenities.length === 1 ? 'y' : 'ies'} selected
                </p>
              )}
            </div>

            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-bnb-accent/15 flex items-center justify-center">
                  <Camera className="w-5 h-5 text-bnb-accent" />
                </div>
                <h2 className="text-xl font-bold text-bnb-cream">Add photos of your space</h2>
              </div>
              <p className="text-bnb-silver/60 text-sm mb-4">
                Great photos help guests imagine staying in your space. Upload up to 10 images.
              </p>

              <CloudinaryUpload
                onUpload={handleCloudinaryUpload}
                folder="bnb-property-images"
                maxSize={5}
                multiple={true}
                acceptedFormats={['image/jpeg', 'image/png', 'image/webp']}
                className="w-full"
              >
                <div className="w-full border-2 border-dashed border-bnb-silver/20 rounded-2xl p-8 flex flex-col items-center gap-3 hover:border-bnb-accent/50 hover:bg-bnb-accent/5 transition-all group">
                  <div className="w-12 h-12 rounded-xl bg-bnb-silver/10 flex items-center justify-center group-hover:bg-bnb-accent/15 transition-colors">
                    <Upload className="w-6 h-6 text-bnb-silver/60 group-hover:text-bnb-accent transition-colors" />
                  </div>
                  <div className="text-center">
                    <span className="font-semibold text-bnb-cream text-sm">Click to upload photos</span>
                    <span className="text-xs text-bnb-silver/40">Up to 10 photos · Max 5 MB each</span>
                  </div>
                </div>
              </CloudinaryUpload>

              {data.media.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-4">
                  {data.media.map((media, idx) => (
                    <div key={idx} className="relative aspect-video rounded-xl overflow-hidden border border-bnb-silver/15">
                      <CloudinaryImage
                        publicId={media.publicId || `legacy-${idx}`}
                        alt={`Property photo ${idx + 1}`}
                        width={300}
                        height={200}
                        crop="fill"
                        className="w-full h-full object-cover"
                        zoomable={true}
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(idx)}
                        className="absolute top-1.5 right-1.5 w-6 h-6 bg-black/60 text-white rounded-full flex items-center justify-center hover:bg-red-500 transition-colors"
                      >
                        <X className="w-3 h-3" />
                      </button>
                      {idx === 0 && (
                        <span className="absolute bottom-1.5 left-1.5 bg-bnb-accent text-white text-[9px] font-bold px-2 py-0.5 rounded-full">
                          Cover
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        );

      case 6:
        return (
          <motion.div key="step6" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-bnb-accent/15 flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-bnb-accent" />
              </div>
              <h2 className="text-2xl font-bold text-bnb-cream">Set your pricing</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="glass-panel p-5 rounded-2xl border border-bnb-silver/15">
                <label className={labelClass}>Base Price / Night *</label>
                <div className="flex items-center gap-3">
                  <select
                    className="px-3 py-2 bg-bnb-silver/5 border border-bnb-silver/20 rounded-lg text-bnb-cream text-sm outline-none focus:border-bnb-accent transition-colors"
                    value={data.pricing.currency}
                    onChange={(e) => updateData({ pricing: { ...data.pricing, currency: e.target.value } })}
                  >
                    <option value="USD" className="bg-bnb-dark">USD $</option>
                    <option value="KES" className="bg-bnb-dark">KES Ksh</option>
                    <option value="EUR" className="bg-bnb-dark">EUR €</option>
                    <option value="GBP" className="bg-bnb-dark">GBP £</option>
                  </select>
                  <input
                    type="number"
                    min={0}
                    className="text-3xl font-bold bg-transparent border-none outline-none w-full text-bnb-cream"
                    value={data.pricing.basePrice || ''}
                    onChange={(e) => updateData({ pricing: { ...data.pricing, basePrice: parseInt(e.target.value) || 0 } })}
                    placeholder="0"
                  />
                </div>
              </div>
              <div className="glass-panel p-5 rounded-2xl border border-bnb-silver/15">
                <label className={labelClass}>Cleaning Fee (optional)</label>
                <div className="flex items-center gap-3">
                  <span className="text-lg text-bnb-silver/60 font-bold">{data.pricing.currency}</span>
                  <input
                    type="number"
                    min={0}
                    className="text-3xl font-bold bg-transparent border-none outline-none w-full text-bnb-cream"
                    value={data.pricing.cleaningFee || ''}
                    onChange={(e) => updateData({ pricing: { ...data.pricing, cleaningFee: parseInt(e.target.value) || 0 } })}
                    placeholder="0"
                  />
                </div>
              </div>
            </div>

            {data.pricing.basePrice > 0 && (
              <div className="glass-panel p-6 rounded-2xl border border-bnb-silver/15">
                <h3 className="text-sm font-bold text-bnb-cream uppercase tracking-widest mb-4">What guests will pay (1 night)</h3>
                <div className="space-y-3 text-sm text-bnb-silver/70">
                  <div className="flex justify-between">
                    <span>Base Accommodation</span>
                    <span className="font-semibold text-bnb-cream">{data.pricing.currency} {data.pricing.basePrice}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Cleaning Fee</span>
                    <span className="font-semibold text-bnb-cream">{data.pricing.currency} {data.pricing.cleaningFee || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Service Fee</span>
                    <span className="font-semibold text-bnb-cream">{data.pricing.currency} 25</span>
                  </div>
                  <div className="flex justify-between font-bold text-base pt-3 border-t border-bnb-silver/15 text-bnb-cream">
                    <span>Total</span>
                    <span>{data.pricing.currency} {(data.pricing.basePrice) + (data.pricing.cleaningFee || 0) + 25}</span>
                  </div>
                </div>
                <p className="text-xs text-bnb-silver/40 mt-4">
                  You receive the base price minus the platform service fee (approx 3%).
                </p>
              </div>
            )}

            <p className="text-sm text-bnb-silver/50">
              Average comparable properties are priced at <strong className="text-bnb-cream">$142/night</strong>. Smart Pricing adjustments can be enabled after publishing.
            </p>
          </motion.div>
        );

      case 7:
        return (
          <motion.div key="step7" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
            <div>
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-bnb-accent/15 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5 text-bnb-accent" />
                </div>
                <h2 className="text-xl font-bold text-bnb-cream">Security & House Rules</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="glass-panel p-4 rounded-xl border border-bnb-silver/15">
                    <label className="block text-sm font-semibold text-bnb-cream mb-3">Booking Settings</label>
                    <div className="space-y-3">
                      <label className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={data.security.instantBook}
                          onChange={(e) => updateData({ security: { ...data.security, instantBook: e.target.checked } })}
                          className="w-4 h-4 text-bnb-accent rounded"
                        />
                        <span className="text-sm text-bnb-cream">Instant Book</span>
                      </label>
                      <label className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={data.security.requireVerification}
                          onChange={(e) => updateData({ security: { ...data.security, requireVerification: e.target.checked } })}
                          className="w-4 h-4 text-bnb-accent rounded"
                        />
                        <span className="text-sm text-bnb-cream">Require Guest Verification</span>
                      </label>
                    </div>
                  </div>

                  <div className="glass-panel p-4 rounded-xl border border-bnb-silver/15">
                    <label className="block text-sm font-semibold text-bnb-cream mb-3">Security Deposit</label>
                    <div className="flex items-center gap-3">
                      <span className="text-lg text-bnb-silver/60">{data.pricing.currency}</span>
                      <input
                        type="number"
                        min={0}
                        step={10}
                        className="text-2xl font-bold bg-transparent border-none outline-none w-full text-bnb-cream"
                        value={data.security.securityDeposit || ''}
                        onChange={(e) => updateData({ security: { ...data.security, securityDeposit: parseInt(e.target.value) || 0 } })}
                        placeholder="100"
                      />
                    </div>
                    <p className="text-xs text-bnb-silver/40 mt-2">Refundable if no damage occurs</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="glass-panel p-4 rounded-xl border border-bnb-silver/15">
                    <label className="block text-sm font-semibold text-bnb-cream mb-3">Cancellation Policy</label>
                    <select
                      className="w-full px-3 py-2 bg-bnb-silver/5 border border-bnb-silver/20 rounded-lg text-bnb-cream text-sm outline-none focus:border-bnb-accent transition-colors"
                      value={data.security.cancellationPolicy}
                      onChange={(e) => updateData({ security: { ...data.security, cancellationPolicy: e.target.value as any } })}
                    >
                      <option value="flexible" className="bg-bnb-dark">Flexible (24h)</option>
                      <option value="moderate" className="bg-bnb-dark">Moderate (48h)</option>
                      <option value="strict" className="bg-bnb-dark">Strict (7 days)</option>
                    </select>
                    <p className="text-xs text-bnb-silver/40 mt-2">Guests can cancel up to the time limit for a full refund</p>
                  </div>

                  <div className="glass-panel p-4 rounded-xl border border-bnb-silver/15">
                    <label className="block text-sm font-semibold text-bnb-cream mb-3">Check-in & Check-out Times</label>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs text-bnb-silver/60 mb-1">Check-in</label>
                        <input
                          type="time"
                          className="w-full px-3 py-2 bg-bnb-silver/5 border border-bnb-silver/20 rounded-lg text-bnb-cream text-sm outline-none focus:border-bnb-accent transition-colors"
                          value={data.security.checkInTime}
                          onChange={(e) => updateData({ security: { ...data.security, checkInTime: e.target.value } })}
                        />
                      </div>
                      <div>
                        <label className="text-xs text-bnb-silver/60 mb-1">Check-out</label>
                        <input
                          type="time"
                          className="w-full px-3 py-2 bg-bnb-silver/5 border border-bnb-silver/20 rounded-lg text-bnb-cream text-sm outline-none focus:border-bnb-accent transition-colors"
                          value={data.security.checkOutTime}
                          onChange={(e) => updateData({ security: { ...data.security, checkOutTime: e.target.value } })}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        );

      case 8:
        return (
          <motion.div key="step8" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
            <div>
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-bnb-accent/15 flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-bnb-accent" />
                </div>
                <h2 className="text-xl font-bold text-bnb-cream">Availability Settings</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="glass-panel p-4 rounded-xl border border-bnb-silver/15">
                  <label className="block text-sm font-semibold text-bnb-cream mb-3">Length of Stay</label>
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs text-bnb-silver/60 mb-1">Minimum Nights</label>
                      <input
                        type="number"
                        min={1}
                        max={30}
                        className="w-full px-3 py-2 bg-bnb-silver/5 border border-bnb-silver/20 rounded-lg text-bnb-cream text-sm outline-none focus:border-bnb-accent transition-colors"
                        value={data.availability.minNights}
                        onChange={(e) => updateData({ availability: { ...data.availability, minNights: parseInt(e.target.value) || 1 } })}
                      />
                    </div>
                    <div>
                      <label className="text-xs text-bnb-silver/60 mb-1">Maximum Nights</label>
                      <input
                        type="number"
                        min={1}
                        max={365}
                        className="w-full px-3 py-2 bg-bnb-silver/5 border border-bnb-silver/20 rounded-lg text-bnb-cream text-sm outline-none focus:border-bnb-accent transition-colors"
                        value={data.availability.maxNights}
                        onChange={(e) => updateData({ availability: { ...data.availability, maxNights: parseInt(e.target.value) || 30 } })}
                      />
                    </div>
                  </div>
                </div>

                <div className="glass-panel p-4 rounded-xl border border-bnb-silver/15">
                  <label className="block text-sm font-semibold text-bnb-cream mb-3">Booking Requirements</label>
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs text-bnb-silver/60 mb-1">Advance Notice (hours)</label>
                      <input
                        type="number"
                        min={0}
                        max={168}
                        className="w-full px-3 py-2 bg-bnb-silver/5 border border-bnb-silver/20 rounded-lg text-bnb-cream text-sm outline-none focus:border-bnb-accent transition-colors"
                        value={data.availability.advanceNotice}
                        onChange={(e) => updateData({ availability: { ...data.availability, advanceNotice: parseInt(e.target.value) || 24 } })}
                      />
                      <p className="text-xs text-bnb-silver/40 mt-1">How much notice guests must give</p>
                    </div>
                    <div>
                      <label className="text-xs text-bnb-silver/60 mb-1">Preparation Time (hours)</label>
                      <input
                        type="number"
                        min={0}
                        max={48}
                        className="w-full px-3 py-2 bg-bnb-silver/5 border border-bnb-silver/20 rounded-lg text-bnb-cream text-sm outline-none focus:border-bnb-accent transition-colors"
                        value={data.availability.preparationTime}
                        onChange={(e) => updateData({ availability: { ...data.availability, preparationTime: parseInt(e.target.value) || 2 } })}
                      />
                      <p className="text-xs text-bnb-silver/40 mt-1">Time needed between stays</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        );

      default:
        return null;
    }
  };

  const isNextDisabled = () => {
    switch (data.step) {
      case 1: return !data.basicInfo.category;
      case 2: return !data.basicInfo.name.trim() || !data.basicInfo.description.trim();
      case 3: return !data.location.address.trim() || !data.location.city.trim();
      case 4: return data.capacity.guests < 1 || data.capacity.bedrooms < 1;
      case 5: return data.amenities.length === 0 || data.media.length === 0;
      case 6: return data.pricing.basePrice <= 0;
      case 7: return false; // Security step is optional
      case 8: return data.availability.minNights < 1 || data.availability.maxNights < data.availability.minNights;
      default: return false;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-bnb-dark pt-20 md:pt-36">
      {/* Header */}
      <header className="px-6 py-4 flex justify-between items-center border-b border-bnb-silver/10 sticky top-20 md:top-36 bg-bnb-dark/95 backdrop-blur-md z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-bnb-accent rounded-lg flex items-center justify-center shadow-lg shadow-bnb-accent/30">
            <span className="text-white text-sm font-black">B</span>
          </div>
          <h1 className="font-bold text-bnb-cream text-base">Become a Host</h1>
        </div>
        <Button variant="glass" size="sm" onClick={() => window.location.href = '/host/homes'}>
          Save & Exit
        </Button>
      </header>

      {/* Step progress */}
      <div className="bg-bnb-dark/80 border-b border-bnb-silver/10 px-6 py-3">
        <div className="max-w-2xl mx-auto flex items-center gap-2">
          {STEP_LABELS.map((label, i) => (
            <React.Fragment key={i}>
              <div className="flex items-center gap-2 shrink-0">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                  i + 1 < data.step
                    ? 'bg-bnb-accent text-white shadow-lg shadow-bnb-accent/30'
                    : i + 1 === data.step
                    ? 'bg-bnb-cream text-bnb-dark'
                    : 'bg-bnb-silver/15 text-bnb-silver/50'
                }`}>
                  {i + 1 < data.step ? <Check className="w-3.5 h-3.5" /> : i + 1}
                </div>
                <span className={`text-xs hidden md:block font-medium ${i + 1 === data.step ? 'text-bnb-cream font-bold' : 'text-bnb-silver/40'}`}>
                  {label}
                </span>
              </div>
              {i < STEP_LABELS.length - 1 && (
                <div className={`flex-1 h-0.5 mx-1 rounded-full transition-all ${i + 1 < data.step ? 'bg-bnb-accent' : 'bg-bnb-silver/15'}`} />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Content */}
      <main className="flex-1 max-w-2xl mx-auto w-full px-6 py-10">
        <AnimatePresence mode="wait">
          {renderStep()}
        </AnimatePresence>
      </main>

      {/* Footer nav */}
      <footer className="px-6 py-4 border-t border-bnb-silver/10 sticky bottom-0 bg-bnb-dark/95 backdrop-blur-md">
        <div className="max-w-2xl mx-auto flex justify-between items-center">
          <button
            onClick={prevStep}
            disabled={data.step === 1}
            className="flex items-center gap-2 font-semibold text-bnb-silver hover:text-bnb-cream disabled:opacity-30 transition-colors text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>

          <span className="text-xs text-bnb-silver/40 font-medium">
            Step <span className="text-bnb-cream font-bold">{data.step}</span> of {TOTAL_STEPS}
          </span>

          <Button
            onClick={data.step === TOTAL_STEPS ? submitProperty : nextStep}
            variant="primary"
            disabled={isSubmitting || isNextDisabled()}
          >
            {isSubmitting ? 'Publishing…' : data.step === TOTAL_STEPS ? 'Publish Listing' : 'Next →'}
          </Button>
        </div>
      </footer>
    </div>
  );
}
