'use client';

import React from 'react';
import { useHostingWizard } from '@/hooks/useHostingWizard';
import { Button } from '@/components/ui/Button';
import { motion, AnimatePresence } from 'framer-motion';

export default function CreateHomeListing() {
  const { data, updateData, nextStep, prevStep, submitProperty, isSubmitting } = useHostingWizard();

  const renderStep = () => {
    switch (data.step) {
      case 1:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <h2 className="text-3xl font-bold">What kind of place will you be hosting?</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {['Entire Home', 'Private Room', 'Shared Room', 'Apartment', 'Villa'].map((type) => (
                <button
                  key={type}
                  onClick={() => updateData({ basicInfo: { ...data.basicInfo, category: type } })}
                  className={`p-6 text-left border-2 rounded-bnb transition-all ${
                    data.basicInfo.category === type ? 'border-brand-dark bg-surface-hover' : 'border-surface-border'
                  }`}
                >
                  <span className="font-semibold">{type}</span>
                </button>
              ))}
            </div>
          </motion.div>
        );
      case 2:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <h2 className="text-3xl font-bold">Tell us about your space</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-brand-gray mb-2">Listing Title</label>
                <input
                  type="text"
                  className="w-full p-4 border border-surface-border rounded-bnb text-lg"
                  placeholder="e.g. Modern Villa with Infinity Pool"
                  value={data.basicInfo.name}
                  onChange={(e) => updateData({ basicInfo: { ...data.basicInfo, name: e.target.value } })}
                />
              </div>
              <div>
                <label className="block text-brand-gray mb-2">Description</label>
                <textarea
                  rows={5}
                  className="w-full p-4 border border-surface-border rounded-bnb"
                  placeholder="Describe what makes your place special..."
                  value={data.basicInfo.description}
                  onChange={(e) => updateData({ basicInfo: { ...data.basicInfo, description: e.target.value } })}
                />
              </div>
            </div>
          </motion.div>
        );
      case 3:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <h2 className="text-3xl font-bold">Set your pricing</h2>
            <div className="bg-brand-light p-8 rounded-bnb border border-surface-border">
              <div className="flex items-center gap-4 mb-6">
                <span className="text-5xl font-bold">$</span>
                <input
                  type="number"
                  className="text-6xl font-bold bg-transparent border-none outline-none w-full"
                  value={data.pricing.basePrice}
                  onChange={(e) => updateData({ pricing: { ...data.pricing, basePrice: parseInt(e.target.value) } })}
                />
              </div>
              <p className="text-brand-gray">The average price for similar homes in your area is $142.</p>
            </div>
            <div className="flex items-center gap-4 p-4 border rounded-bnb">
              <input type="checkbox" className="w-5 h-5 accent-brand-primary" checked />
              <label>Enable Smart Pricing (suggestions based on local demand)</label>
            </div>
          </motion.div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Wizard Header */}
      <header className="p-6 flex justify-between items-center border-b border-surface-border">
        <h1 className="font-bold text-xl italic">Become a Host</h1>
        <Button variant="outline" size="sm">Save & Exit</Button>
      </header>

      {/* Main Form Content */}
      <main className="flex-1 max-w-2xl mx-auto w-full px-6 py-12">
        <AnimatePresence mode="wait">
          {renderStep()}
        </AnimatePresence>
      </main>

      {/* Wizard Footer (Navigation) */}
      <footer className="p-6 border-t border-surface-border">
        <div className="max-w-2xl mx-auto flex justify-between items-center">
          <button
            onClick={prevStep}
            disabled={data.step === 1}
            className="font-semibold underline disabled:opacity-30"
          >
            Back
          </button>
          <div className="flex-1 h-1 bg-surface-border mx-8 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-brand-dark"
              animate={{ width: `${(data.step / 3) * 100}%` }}
            />
          </div>
          <Button 
            onClick={data.step === 3 ? submitProperty : nextStep} 
            variant="secondary"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Creating...' : data.step === 3 ? 'Publish Listing' : 'Next'}
          </Button>
        </div>
      </footer>
    </div>
  );
}
