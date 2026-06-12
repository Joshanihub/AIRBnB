'use client';

import Link from 'next/link';
import { BookOpen, CheckCircle, AlertCircle, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';

const gettingStartedSteps = [
  {
    step: 1,
    title: 'Create Your Account',
    description: 'Sign up with your email or social media account. You can also sign up with just a phone number.',
    features: [
      'Choose a username',
      'Add a profile photo',
      'Verify your email address'
    ]
  },
  {
    step: 2,
    title: 'Complete Your Profile',
    description: 'Add a photo and tell hosts about yourself. This helps build trust in the community.',
    features: [
      'Add a profile picture',
      'Write a short bio',
      'Verify your phone number'
    ]
  },
  {
    step: 3,
    title: 'Search for Properties',
    description: 'Browse available properties by location, dates, price, and amenities.',
    features: [
      'Use flexible dates for more options',
      'Set your budget',
      'Filter by amenities'
    ]
  },
  {
    step: 4,
    title: 'Make Your First Booking',
    description: 'Select a property and complete your reservation. You\'ll see the full price breakdown before confirming.',
    features: [
      'Review the cancellation policy',
      'Check house rules',
      'Message the host with questions'
    ]
  },
  {
    step: 5,
    title: 'Enjoy Your Stay',
    description: 'Check in, make memories, and share your experience with a review after checkout.',
    features: [
      'Check in instructions from host',
      'Contact host with any questions',
      'Leave a review to help others'
    ]
  }
];

export default function GettingStartedPage() {
  return (
    <div className="space-y-12 mt-20 pb-16">
      {/* Header */}
      <div className="max-w-4xl mx-auto px-4 text-center">
        <h1 className="text-4xl font-bold text-bnb-cream mb-3">Getting Started</h1>
        <p className="text-lg text-bnb-silver/80">
          Your guide to booking your first stay
        </p>
      </div>

      {/* Steps */}
      <div className="max-w-4xl mx-auto px-4">
        <div className="space-y-6">
          {gettingStartedSteps.map((item, idx) => (
            <div key={idx} className="glass-panel rounded-2xl p-6 border border-white/10">
              <div className="flex gap-6">
                {/* Step Number */}
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 rounded-full bg-bnb-accent text-bnb-dark font-bold flex items-center justify-center text-lg">
                    {item.step}
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <h3 className="text-xl font-bold text-bnb-cream mb-2">{item.title}</h3>
                  <p className="text-bnb-silver/70 mb-4">{item.description}</p>
                  <div className="space-y-2">
                    {item.features.map((feature, fIdx) => (
                      <div key={fIdx} className="flex items-start gap-2 text-sm text-bnb-silver/80">
                        <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                        {feature}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Pro Tips */}
      <div className="max-w-4xl mx-auto px-4">
        <div className="glass-panel rounded-3xl p-8 border border-white/10">
          <h2 className="text-2xl font-bold text-bnb-cream mb-6">Pro Tips for Better Bookings</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                icon: BookOpen,
                title: 'Read Reviews Carefully',
                description: 'Check recent reviews to see what other guests experienced at the property'
              },
              {
                icon: AlertCircle,
                title: 'Check Cancellation Policies',
                description: 'Understand the cancellation policy before booking, especially for longer stays'
              },
              {
                icon: CheckCircle,
                title: 'Message Before Booking',
                description: 'Ask the host questions about the property. Quick responses are a good sign'
              },
              {
                icon: ArrowRight,
                title: 'Start with Verified Hosts',
                description: 'Look for hosts with many positive reviews and superhost status'
              }
            ].map((tip, idx) => {
              const Icon = tip.icon;
              return (
                <div key={idx} className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <Icon className="w-6 h-6 text-bnb-accent mb-3" />
                  <h3 className="font-bold text-bnb-cream mb-2">{tip.title}</h3>
                  <p className="text-sm text-bnb-silver/70">{tip.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="max-w-4xl mx-auto px-4">
        <div className="glass-panel rounded-3xl p-8 border border-bnb-accent/20 bg-bnb-accent/[0.02] text-center">
          <h2 className="text-2xl font-bold text-bnb-cream mb-3">Ready to Explore?</h2>
          <p className="text-bnb-silver/80 mb-6">
            Start your journey and discover amazing places to stay
          </p>
          <Link href="/explore">
            <Button className="btn-primary">Browse Properties</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
