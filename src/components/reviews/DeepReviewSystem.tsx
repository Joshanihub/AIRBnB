'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';

interface Review {
  id: string;
  userName: string;
  userAvatar: string;
  date: string;
  content: string;
  ratings: {
    cleanliness: number;
    accuracy: number;
    communication: number;
    location: number;
    checkIn: number;
    value: number;
  };
}

const RatingBar = ({ label, score }: { label: string, score: number }) => (
  <div className="flex items-center justify-between gap-4 w-full">
    <span className="text-sm font-medium text-brand-dark flex-1">{label}</span>
    <div className="flex items-center gap-3 flex-1 max-w-[150px]">
      <div className="h-1 bg-surface-border flex-1 rounded-full relative overflow-hidden">
        <div className="h-full bg-brand-dark absolute left-0" style={{ width: `${(score / 5) * 100}%` }} />
      </div>
      <span className="text-[11px] font-bold">{score.toFixed(1)}</span>
    </div>
  </div>
);

export const DeepReviewSystem: React.FC<{ reviews: Review[] }> = ({ reviews }) => {
  const [search, setSearch] = useState('');

  const filteredReviews = reviews.filter(r =>
    r.content.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <section className="py-12 border-t border-surface-border">
      <div className="flex items-center gap-2 text-2xl font-bold mb-8">
        <span>★</span>
        <span>4.92 · {reviews.length} reviews</span>
      </div>

      {/* Category Ratings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-20 gap-y-4 mb-12">
        <RatingBar label="Cleanliness" score={4.9} />
        <RatingBar label="Accuracy" score={4.8} />
        <RatingBar label="Communication" score={5.0} />
        <RatingBar label="Location" score={4.7} />
        <RatingBar label="Check-in" score={4.9} />
        <RatingBar label="Value" score={4.8} />
      </div>

      {/* Search Input */}
      <div className="relative mb-8 max-w-md">
        <input
          type="text"
          placeholder="Search within reviews"
          className="w-full p-3 pl-10 border border-surface-border rounded-full bg-surface-hover outline-none focus:ring-2 focus:ring-brand-primary"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <span className="absolute left-4 top-1/2 -translate-y-1/2 opacity-50">🔍</span>
      </div>

      {/* Reviews List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-20 gap-y-12">
        {filteredReviews.map((review) => (
          <div key={review.id} className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-brand-light flex items-center justify-center font-bold text-brand-primary">
                {review.userAvatar ? <img src={review.userAvatar} className="rounded-full" /> : review.userName[0]}
              </div>
              <div>
                <h4 className="font-bold">{review.userName}</h4>
                <p className="text-sm text-brand-gray">{review.date}</p>
              </div>
            </div>
            <p className="text-brand-dark leading-relaxed">
              {review.content}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
};
