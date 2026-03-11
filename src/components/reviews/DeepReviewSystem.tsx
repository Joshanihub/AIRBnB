'use client';

import React, { useState } from 'react';
import Image from 'next/image';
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
    <span className="text-sm font-medium text-bnb-cream flex-1">{label}</span>
    <div className="flex items-center gap-3 flex-1 max-w-[150px]">
      <div className="h-1 bg-bnb-silver/15 flex-1 rounded-full relative overflow-hidden">
        <div className="h-full bg-bnb-accent absolute left-0" style={{ width: `${(score / 5) * 100}%` }} />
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
    <section className="py-12 border-t border-bnb-silver/10">
      <div className="flex items-center gap-2 text-2xl font-bold text-bnb-cream mb-8">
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
          className="w-full p-3 pl-10 bg-bnb-silver/5 border border-bnb-silver/20 rounded-full text-bnb-cream placeholder:text-bnb-silver/40 outline-none focus:border-bnb-accent transition-colors text-sm"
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
            <div className="w-12 h-12 rounded-full bg-bnb-accent/15 flex items-center justify-center font-bold text-bnb-accent overflow-hidden shrink-0">
                {review.userAvatar ? <Image src={review.userAvatar} alt={review.userName} width={48} height={48} className="w-full h-full object-cover rounded-full" /> : review.userName[0]}
              </div>
              <div>
                <h4 className="font-bold text-bnb-cream">{review.userName}</h4>
                <p className="text-sm text-bnb-silver/50">{review.date}</p>
              </div>
            </div>
            <p className="text-bnb-silver/80 leading-relaxed text-sm">
              {review.content}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
};
