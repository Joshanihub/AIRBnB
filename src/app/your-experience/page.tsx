'use client';

import { useAuth } from '@/hooks/useUnifiedAuth';
import Link from 'next/link';
import { Compass, Calendar, MapPin, Users, Heart, Star, MessageSquare, Camera, Bookmark } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function YourExperiencePage() {
  const { user } = useAuth();

  return (
    <div className="space-y-12 mt-20 pb-16">
      {/* Header */}
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-4xl font-bold text-bnb-cream mb-3">Your Experience</h1>
        <p className="text-lg text-bnb-silver/80">
          Discover, book, and manage your trips and experiences
        </p>
      </div>

      {/* Quick Actions Grid */}
      <div className="max-w-6xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* My Bookings */}
          <Link href="/my-bookings" className="group">
            <div className="glass-panel rounded-2xl p-6 border border-white/10 hover:border-bnb-accent/30 transition-all h-full hover:scale-105">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Calendar size={24} className="text-white" />
              </div>
              <h3 className="text-xl font-bold text-bnb-cream mb-2">My Bookings</h3>
              <p className="text-bnb-silver/70 text-sm mb-4">
                View upcoming trips and past stays
              </p>
              <span className="inline-block px-3 py-1 rounded-lg bg-bnb-accent/10 text-bnb-accent text-xs font-semibold">
                View Trips
              </span>
            </div>
          </Link>

          {/* Saved Listings */}
          <Link href="/saved" className="group">
            <div className="glass-panel rounded-2xl p-6 border border-white/10 hover:border-bnb-accent/30 transition-all h-full hover:scale-105">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Heart size={24} className="text-white" />
              </div>
              <h3 className="text-xl font-bold text-bnb-cream mb-2">Saved Listings</h3>
              <p className="text-bnb-silver/70 text-sm mb-4">
                Your wishlist of favorite properties
              </p>
              <span className="inline-block px-3 py-1 rounded-lg bg-bnb-accent/10 text-bnb-accent text-xs font-semibold">
                Browse Saved
              </span>
            </div>
          </Link>

          {/* Reviews */}
          <Link href="/reviews/submit" className="group">
            <div className="glass-panel rounded-2xl p-6 border border-white/10 hover:border-bnb-accent/30 transition-all h-full hover:scale-105">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-yellow-500 to-yellow-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Star size={24} className="text-white" />
              </div>
              <h3 className="text-xl font-bold text-bnb-cream mb-2">Write a Review</h3>
              <p className="text-bnb-silver/70 text-sm mb-4">
                Share feedback about your stay
              </p>
              <span className="inline-block px-3 py-1 rounded-lg bg-bnb-accent/10 text-bnb-accent text-xs font-semibold">
                Submit Review
              </span>
            </div>
          </Link>

          {/* Messages */}
          <Link href="/messaging" className="group">
            <div className="glass-panel rounded-2xl p-6 border border-white/10 hover:border-bnb-accent/30 transition-all h-full hover:scale-105">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <MessageSquare size={24} className="text-white" />
              </div>
              <h3 className="text-xl font-bold text-bnb-cream mb-2">Messages</h3>
              <p className="text-bnb-silver/70 text-sm mb-4">
                Chat with hosts about your bookings
              </p>
              <span className="inline-block px-3 py-1 rounded-lg bg-bnb-accent/10 text-bnb-accent text-xs font-semibold">
                Open Messages
              </span>
            </div>
          </Link>

          {/* Explore */}
          <Link href="/explore" className="group">
            <div className="glass-panel rounded-2xl p-6 border border-white/10 hover:border-bnb-accent/30 transition-all h-full hover:scale-105">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Compass size={24} className="text-white" />
              </div>
              <h3 className="text-xl font-bold text-bnb-cream mb-2">Explore</h3>
              <p className="text-bnb-silver/70 text-sm mb-4">
                Discover amazing places to stay
              </p>
              <span className="inline-block px-3 py-1 rounded-lg bg-bnb-accent/10 text-bnb-accent text-xs font-semibold">
                Start Exploring
              </span>
            </div>
          </Link>

          {/* Itinerary */}
          <div className="group">
            <div className="glass-panel rounded-2xl p-6 border border-white/10 hover:border-bnb-accent/30 transition-all h-full hover:scale-105 cursor-pointer">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <MapPin size={24} className="text-white" />
              </div>
              <h3 className="text-xl font-bold text-bnb-cream mb-2">Trip Itinerary</h3>
              <p className="text-bnb-silver/70 text-sm mb-4">
                Plan your activities and explore the area
              </p>
              <span className="inline-block px-3 py-1 rounded-lg bg-bnb-accent/10 text-bnb-accent text-xs font-semibold">
                View Itinerary
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Travel Tips Section */}
      <div className="max-w-6xl mx-auto px-4">
        <div className="glass-panel rounded-3xl p-8 border border-white/10">
          <h2 className="text-2xl font-bold text-bnb-cream mb-6">Traveler Tips</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                icon: Camera,
                title: 'Capture Memories',
                description: 'Share your travel photos and experiences with our community'
              },
              {
                icon: MapPin,
                title: 'Explore Like a Local',
                description: 'Discover hidden gems and local recommendations from hosts'
              },
              {
                icon: Users,
                title: 'Connect with Hosts',
                description: 'Ask hosts for personalized tips and local insights'
              },
              {
                icon: Bookmark,
                title: 'Plan Ahead',
                description: 'Save properties and create lists for future trips'
              }
            ].map((tip, idx) => {
              const Icon = tip.icon;
              return (
                <div key={idx} className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <Icon className="w-5 h-5 text-bnb-accent mb-3" />
                  <h3 className="font-semibold text-bnb-cream mb-2">{tip.title}</h3>
                  <p className="text-sm text-bnb-silver/70">{tip.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Featured Experiences */}
      <div className="max-w-6xl mx-auto px-4">
        <div>
          <h2 className="text-2xl font-bold text-bnb-cream mb-6">Featured Experiences</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { title: 'City Escapes', description: 'Urban adventures in vibrant cities', icon: '🏙️' },
              { title: 'Beach Retreats', description: 'Relax by pristine beaches', icon: '🏖️' },
              { title: 'Mountain Getaways', description: 'Explore scenic mountain ranges', icon: '⛰️' }
            ].map((exp, idx) => (
              <Link href="/explore" key={idx}>
                <div className="glass-panel rounded-2xl p-6 border border-white/10 hover:border-bnb-accent/30 transition-all cursor-pointer hover:scale-105">
                  <div className="text-3xl mb-3">{exp.icon}</div>
                  <h3 className="text-lg font-bold text-bnb-cream mb-2">{exp.title}</h3>
                  <p className="text-sm text-bnb-silver/70">{exp.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Call to Action */}
      <div className="max-w-6xl mx-auto px-4">
        <div className="glass-panel rounded-3xl p-8 border border-bnb-accent/20 bg-bnb-accent/[0.02] text-center">
          <h2 className="text-2xl font-bold text-bnb-cream mb-3">Ready for Your Next Adventure?</h2>
          <p className="text-bnb-silver/80 mb-6">
            Browse thousands of unique properties and experiences around the world
          </p>
          <Link href="/explore">
            <Button className="btn-primary gap-2">
              <Compass size={16} />
              Start Exploring
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
