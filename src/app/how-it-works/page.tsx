'use client';

import Link from 'next/link';
import { CheckCircle, Users, Home, TrendingUp, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function HowItWorksPage() {
  return (
    <div className="space-y-12 mt-20 pb-16">
      {/* Header */}
      <div className="max-w-4xl mx-auto px-4 text-center">
        <h1 className="text-4xl font-bold text-bnb-cream mb-3">How It Works</h1>
        <p className="text-lg text-bnb-silver/80">
          Simple steps to book your next amazing stay or start hosting
        </p>
      </div>

      {/* For Guests */}
      <div className="max-w-6xl mx-auto px-4">
        <h2 className="text-3xl font-bold text-bnb-cream mb-8">For Guests</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-12">
          {[
            {
              step: 1,
              icon: Users,
              title: 'Sign Up',
              description: 'Create your account and verify your identity'
            },
            {
              step: 2,
              icon: MessageSquare,
              title: 'Search',
              description: 'Browse properties by location, dates, and preferences'
            },
            {
              step: 3,
              icon: Home,
              title: 'Book',
              description: 'Choose a property and complete payment securely'
            },
            {
              step: 4,
              icon: MessageSquare,
              title: 'Connect',
              description: 'Message the host with any questions about your stay'
            },
            {
              step: 5,
              icon: CheckCircle,
              title: 'Enjoy',
              description: 'Check in and enjoy your amazing experience'
            }
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="relative">
                <div className="glass-panel rounded-2xl p-6 border border-white/10 text-center h-full flex flex-col">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center mx-auto mb-4">
                    <Icon size={24} className="text-white" />
                  </div>
                  <div className="absolute -top-3 -left-3 w-8 h-8 rounded-full bg-bnb-accent text-bnb-dark font-bold flex items-center justify-center text-sm">
                    {item.step}
                  </div>
                  <h3 className="font-bold text-bnb-cream mb-2">{item.title}</h3>
                  <p className="text-sm text-bnb-silver/70 flex-1">{item.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* For Hosts */}
      <div className="max-w-6xl mx-auto px-4">
        <h2 className="text-3xl font-bold text-bnb-cream mb-8">For Hosts</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            {
              step: 1,
              icon: Home,
              title: 'List Your Space',
              description: 'Add photos, details, and pricing for your property'
            },
            {
              step: 2,
              icon: TrendingUp,
              title: 'Set Availability',
              description: 'Choose dates and manage your calendar easily'
            },
            {
              step: 3,
              icon: Users,
              title: 'Welcome Guests',
              description: 'Receive bookings and communicate with guests'
            },
            {
              step: 4,
              icon: CheckCircle,
              title: 'Earn Money',
              description: 'Get paid securely after guests check out'
            },
            {
              step: 5,
              icon: MessageSquare,
              title: 'Get Reviews',
              description: 'Build your reputation with guest reviews'
            }
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="relative">
                <div className="glass-panel rounded-2xl p-6 border border-white/10 text-center h-full flex flex-col">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center mx-auto mb-4">
                    <Icon size={24} className="text-white" />
                  </div>
                  <div className="absolute -top-3 -left-3 w-8 h-8 rounded-full bg-bnb-accent text-bnb-dark font-bold flex items-center justify-center text-sm">
                    {item.step}
                  </div>
                  <h3 className="font-bold text-bnb-cream mb-2">{item.title}</h3>
                  <p className="text-sm text-bnb-silver/70 flex-1">{item.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* CTA Section */}
      <div className="max-w-6xl mx-auto px-4">
        <div className="glass-panel rounded-3xl p-8 border border-bnb-accent/20 bg-bnb-accent/[0.02]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-2xl font-bold text-bnb-cream mb-3">Ready to Explore?</h3>
              <p className="text-bnb-silver/80 mb-6">
                Discover unique properties and experiences around the world
              </p>
              <Link href="/explore">
                <Button className="btn-primary">Start Exploring</Button>
              </Link>
            </div>
            <div>
              <h3 className="text-2xl font-bold text-bnb-cream mb-3">Want to Host?</h3>
              <p className="text-bnb-silver/80 mb-6">
                Share your space and earn money hosting guests
              </p>
              <Link href="/become-owner">
                <Button className="btn-primary">Become a Host</Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
