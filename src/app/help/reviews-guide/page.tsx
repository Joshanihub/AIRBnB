'use client';

import Link from 'next/link';
import { Star, MessageSquare, Heart, AlertCircle, CheckCircle, Camera, Home } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function ReviewsGuidePage() {
  return (
    <div className="space-y-12 mt-20 pb-16">
      {/* Header */}
      <div className="max-w-4xl mx-auto px-4 text-center">
        <h1 className="text-4xl font-bold text-bnb-cream mb-3">Review Guide</h1>
        <p className="text-lg text-bnb-silver/80">
          How to write helpful reviews and ratings
        </p>
      </div>

      {/* Why Reviews Matter */}
      <div className="max-w-4xl mx-auto px-4">
        <div className="glass-panel rounded-3xl p-8 border border-white/10">
          <h2 className="text-2xl font-bold text-bnb-cream mb-4">Why Reviews Matter</h2>
          <p className="text-bnb-silver/80 mb-4 leading-relaxed">
            Reviews are the foundation of trust in our community. They help future guests make informed decisions and help hosts improve their properties and hospitality.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            {[
              {
                title: 'For Guests',
                description: 'Find properties that match your needs and expectations'
              },
              {
                title: 'For Hosts',
                description: 'Improve your service and attract the right guests'
              },
              {
                title: 'For Community',
                description: 'Maintain high standards and trust across the platform'
              }
            ].map((item, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-white/5 border border-white/10">
                <h3 className="font-bold text-bnb-cream mb-2">{item.title}</h3>
                <p className="text-sm text-bnb-silver/70">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Star Rating Guide */}
      <div className="max-w-4xl mx-auto px-4">
        <h2 className="text-2xl font-bold text-bnb-cream mb-6">Star Rating Guide</h2>
        <div className="space-y-4">
          {[
            {
              stars: 5,
              title: 'Excellent',
              description: 'Exceeded expectations. Everything was perfect, hosts were responsive, and you\'d definitely stay again.',
              color: 'text-green-400'
            },
            {
              stars: 4,
              title: 'Very Good',
              description: 'Met expectations with only minor issues. The property was clean, comfortable, and hosts were friendly.',
              color: 'text-blue-400'
            },
            {
              stars: 3,
              title: 'Average',
              description: 'Adequate but had some notable issues. Some things didn\'t match the listing or there were cleanliness concerns.',
              color: 'text-yellow-400'
            },
            {
              stars: 2,
              title: 'Poor',
              description: 'Significant issues. The property wasn\'t safe, clean, or as described. You would not stay again.',
              color: 'text-orange-400'
            },
            {
              stars: 1,
              title: 'Unacceptable',
              description: 'Serious problems that made the stay unsafe or uninhabitable. You\'d strongly warn others.',
              color: 'text-red-400'
            }
          ].map((rating, idx) => (
            <div key={idx} className="glass-panel rounded-2xl p-6 border border-white/10">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-xl font-bold text-bnb-cream mb-2">{rating.title}</h3>
                  <p className="text-bnb-silver/70">{rating.description}</p>
                </div>
                <div className="flex gap-1 flex-shrink-0 ml-4">
                  {[...Array(rating.stars)].map((_, i) => (
                    <Star key={i} size={20} className={`${rating.color} fill-current`} />
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* What to Include in Your Review */}
      <div className="max-w-4xl mx-auto px-4">
        <div className="glass-panel rounded-3xl p-8 border border-white/10">
          <h2 className="text-2xl font-bold text-bnb-cream mb-6">What to Include</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                icon: Home,
                title: 'Property Condition',
                description: 'Comment on cleanliness, maintenance, and whether it matches the listing'
              },
              {
                icon: MessageSquare,
                title: 'Host Communication',
                description: 'How responsive was the host? Did they answer questions quickly?'
              },
              {
                icon: CheckCircle,
                title: 'Accuracy',
                description: 'Did the property match the photos and description?'
              },
              {
                icon: Heart,
                title: 'Experience',
                description: 'What was the overall vibe? Would you stay here again?'
              },
              {
                icon: Camera,
                title: 'Amenities',
                description: 'Comment on the amenities and facilities provided'
              },
              {
                icon: AlertCircle,
                title: 'Issues',
                description: 'If there were problems, describe them clearly and constructively'
              }
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <div key={idx} className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <Icon className="w-5 h-5 text-bnb-accent mb-2" />
                  <h3 className="font-bold text-bnb-cream mb-1">{item.title}</h3>
                  <p className="text-sm text-bnb-silver/70">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Tips for Writing Good Reviews */}
      <div className="max-w-4xl mx-auto px-4">
        <div className="glass-panel rounded-3xl p-8 border border-white/10">
          <h2 className="text-2xl font-bold text-bnb-cream mb-6">Tips for Good Reviews</h2>
          <div className="space-y-4">
            {[
              'Be specific - mention exact issues or highlights rather than general comments',
              'Be honest but fair - focus on facts rather than opinions',
              'Be constructive - provide feedback that helps hosts improve',
              'Be timely - write your review while the stay is fresh in your mind',
              'Avoid profanity - keep reviews professional and family-friendly',
              'Respect privacy - don\'t share personal information about the host or other guests'
            ].map((tip, idx) => (
              <div key={idx} className="flex gap-3 p-4 rounded-xl bg-white/5 border border-white/10">
                <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                <p className="text-bnb-silver/80">{tip}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="max-w-4xl mx-auto px-4">
        <div className="glass-panel rounded-3xl p-8 border border-bnb-accent/20 bg-bnb-accent/[0.02] text-center">
          <h2 className="text-2xl font-bold text-bnb-cream mb-3">Have a Booking to Review?</h2>
          <p className="text-bnb-silver/80 mb-6">
            Share your experience and help other travelers find amazing places
          </p>
          <Link href="/reviews/submit">
            <Button className="btn-primary">Write a Review</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
