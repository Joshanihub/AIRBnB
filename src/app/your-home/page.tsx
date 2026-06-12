'use client';

import { useAuth } from '@/hooks/useUnifiedAuth';
import Link from 'next/link';
import { Home, FileText, MapPin, Calendar, MessageSquare, Heart, Star, Zap, Lock } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function YourHomePage() {
  const { user } = useAuth();

  return (
    <div className="space-y-12 mt-20 pb-16">
      {/* Header */}
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-4xl font-bold text-bnb-cream mb-3">Your Home</h1>
        <p className="text-lg text-bnb-silver/80">
          Manage your listings, bookings, and property settings all in one place
        </p>
      </div>

      {/* Quick Actions Grid */}
      <div className="max-w-6xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* My Listings */}
          <Link href="/host/listings" className="group">
            <div className="glass-panel rounded-2xl p-6 border border-white/10 hover:border-bnb-accent/30 transition-all h-full hover:scale-105">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Home size={24} className="text-white" />
              </div>
              <h3 className="text-xl font-bold text-bnb-cream mb-2">My Listings</h3>
              <p className="text-bnb-silver/70 text-sm mb-4">
                View and manage your property listings
              </p>
              <span className="inline-block px-3 py-1 rounded-lg bg-bnb-accent/10 text-bnb-accent text-xs font-semibold">
                Browse Properties
              </span>
            </div>
          </Link>

          {/* Calendar & Availability */}
          <Link href="/host/calendar" className="group">
            <div className="glass-panel rounded-2xl p-6 border border-white/10 hover:border-bnb-accent/30 transition-all h-full hover:scale-105">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Calendar size={24} className="text-white" />
              </div>
              <h3 className="text-xl font-bold text-bnb-cream mb-2">Calendar</h3>
              <p className="text-bnb-silver/70 text-sm mb-4">
                Manage availability and block dates
              </p>
              <span className="inline-block px-3 py-1 rounded-lg bg-bnb-accent/10 text-bnb-accent text-xs font-semibold">
                View Calendar
              </span>
            </div>
          </Link>

          {/* Property Details */}
          <div className="group">
            <div className="glass-panel rounded-2xl p-6 border border-white/10 hover:border-bnb-accent/30 transition-all h-full hover:scale-105 cursor-pointer">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <FileText size={24} className="text-white" />
              </div>
              <h3 className="text-xl font-bold text-bnb-cream mb-2">Property Details</h3>
              <p className="text-bnb-silver/70 text-sm mb-4">
                Edit description, photos, and amenities
              </p>
              <span className="inline-block px-3 py-1 rounded-lg bg-bnb-accent/10 text-bnb-accent text-xs font-semibold">
                Edit Details
              </span>
            </div>
          </div>

          {/* Pricing */}
          <Link href="/host/pricing" className="group">
            <div className="glass-panel rounded-2xl p-6 border border-white/10 hover:border-bnb-accent/30 transition-all h-full hover:scale-105">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Zap size={24} className="text-white" />
              </div>
              <h3 className="text-xl font-bold text-bnb-cream mb-2">Pricing</h3>
              <p className="text-bnb-silver/70 text-sm mb-4">
                Set nightly rates and seasonal pricing
              </p>
              <span className="inline-block px-3 py-1 rounded-lg bg-bnb-accent/10 text-bnb-accent text-xs font-semibold">
                Adjust Pricing
              </span>
            </div>
          </Link>

          {/* Guest Reviews */}
          <div className="group">
            <div className="glass-panel rounded-2xl p-6 border border-white/10 hover:border-bnb-accent/30 transition-all h-full hover:scale-105 cursor-pointer">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-yellow-500 to-yellow-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Star size={24} className="text-white" />
              </div>
              <h3 className="text-xl font-bold text-bnb-cream mb-2">Reviews</h3>
              <p className="text-bnb-silver/70 text-sm mb-4">
                Read and respond to guest reviews
              </p>
              <span className="inline-block px-3 py-1 rounded-lg bg-bnb-accent/10 text-bnb-accent text-xs font-semibold">
                View Reviews
              </span>
            </div>
          </div>

          {/* Safety & Rules */}
          <div className="group">
            <div className="glass-panel rounded-2xl p-6 border border-white/10 hover:border-bnb-accent/30 transition-all h-full hover:scale-105 cursor-pointer">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Lock size={24} className="text-white" />
              </div>
              <h3 className="text-xl font-bold text-bnb-cream mb-2">Safety & Rules</h3>
              <p className="text-bnb-silver/70 text-sm mb-4">
                Set house rules and safety policies
              </p>
              <span className="inline-block px-3 py-1 rounded-lg bg-bnb-accent/10 text-bnb-accent text-xs font-semibold">
                Manage Rules
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Pro Tips Section */}
      <div className="max-w-6xl mx-auto px-4">
        <div className="glass-panel rounded-3xl p-8 border border-white/10">
          <h2 className="text-2xl font-bold text-bnb-cream mb-6">Hosting Tips</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                title: 'Perfect Your Listing',
                description: 'High-quality photos and detailed descriptions attract more bookings'
              },
              {
                title: 'Competitive Pricing',
                description: 'Research similar properties in your area to set optimal rates'
              },
              {
                title: 'Quick Response Time',
                description: 'Respond to inquiries within 1 hour for better booking rates'
              },
              {
                title: 'Maintain High Standards',
                description: 'Regular cleaning and maintenance ensure excellent reviews'
              }
            ].map((tip, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-white/5 border border-white/10">
                <h3 className="font-semibold text-bnb-cream mb-2">{tip.title}</h3>
                <p className="text-sm text-bnb-silver/70">{tip.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Call to Action */}
      <div className="max-w-6xl mx-auto px-4">
        <div className="glass-panel rounded-3xl p-8 border border-bnb-accent/20 bg-bnb-accent/[0.02] text-center">
          <h2 className="text-2xl font-bold text-bnb-cream mb-3">Need Help Managing Your Property?</h2>
          <p className="text-bnb-silver/80 mb-6">
            Check out our hosting guides and resources to maximize your success
          </p>
          <Link href="/host/resources">
            <Button className="btn-primary gap-2">
              <FileText size={16} />
              Explore Hosting Resources
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
