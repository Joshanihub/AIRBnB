'use client';

import React, { useState, useEffect, useCallback, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useUnifiedAuth';
import axios from 'axios';
import Image from 'next/image';
import { Star, Filter, Search, ThumbsUp, MessageSquare, User, Calendar, Award } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useSearchParams } from 'next/navigation';
import { format } from 'date-fns';

interface Review {
  id: number;
  rating: number;
  comment: string | null;
  created_at: string;
  user: {
    id: number;
    name: string;
    profile_picture_url: string | null;
  };
  host_replies?: Array<{
    id: number;
    content: string;
    created_at: string;
    host: {
      id: number;
      name: string;
      profile_picture_url: string | null;
    };
  }>;
  _count: {
    helpful_votes: number;
  };
}

interface ReviewStats {
  totalReviews: number;
  avgRating: number;
  ratingDistribution: Array<{
    rating: number;
    count: number;
    percentage: number;
  }>;
  isGuestFavorite: boolean;
  recentReviews: number;
}

function ReviewsPageContent() {
  const router = useRouter();
  const { token } = useAuth();
  const searchParams = useSearchParams();
  const roomId = searchParams?.get('roomId') || '13'; // Default to room 13 if no ID provided

  const [reviews, setReviews] = useState<Review[]>([]);
  const [stats, setStats] = useState<ReviewStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'recent' | 'rating_high' | 'rating_low'>('recent');
  const [filterRating, setFilterRating] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

  const fetchReviews = useCallback(async () => {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
        sort: sortBy
      });

      if (searchQuery) params.append('search', searchQuery);
      if (filterRating) params.append('rating', filterRating.toString());

      const response = await axios.get(`${API_URL}/reviews/room/${roomId}?${params}`);
      setReviews(response.data.reviews);
      setTotalPages(response.data.pagination.pages);
    } catch (error) {
      console.error('Error fetching reviews:', error);
    } finally {
      setLoading(false);
    }
  }, [roomId, searchQuery, sortBy, filterRating, page, API_URL]);

  const fetchStats = useCallback(async () => {
    try {
      const response = await axios.get(`${API_URL}/reviews/room/${roomId}/stats`);
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching review stats:', error);
    }
  }, [roomId, API_URL]);

  useEffect(() => {
    fetchReviews();
    fetchStats();
  }, [roomId, searchQuery, sortBy, filterRating, page, fetchReviews, fetchStats]);

  const handleHelpfulVote = async (reviewId: number) => {
    if (!token) {
      router.push(`/login?redirect=/reviews?roomId=${roomId}`);
      return;
    }

    try {
      await axios.post(`${API_URL}/reviews/${reviewId}/helpful`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchReviews();
    } catch (error) {
      console.error('Error marking review helpful:', error);
    }
  };

  const renderStars = (rating: number, size = 'w-4 h-4') => (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${size} ${star <= rating ? 'text-bnb-accent fill-bnb-accent' : 'text-white/10'}`}
        />
      ))}
    </div>
  );

  if (loading) return (
    <div className="min-h-screen bg-bnb-dark flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-4 border-bnb-accent border-t-transparent" />
    </div>
  );

  return (
    <div className="min-h-screen bg-bnb-dark pt-32 pb-20 px-6 sm:px-10 lg:px-16">
      <div className="max-w-5xl mx-auto">
        {/* Real-time Stat Cards */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <div className="p-8 rounded-[32px] glass-panel border-white/10 flex flex-col items-center text-center">
            <p className="text-sm font-bold text-bnb-silver/40 uppercase tracking-widest mb-2">Average Rating</p>
            <p className="text-6xl font-black text-bnb-cream mb-4">{stats?.avgRating.toFixed(1) || '0.0'}</p>
            {renderStars(Math.round(stats?.avgRating || 0), 'w-5 h-5')}
          </div>

          <div className="p-8 rounded-[32px] glass-panel border-white/10 flex flex-col items-center text-center">
            <p className="text-sm font-bold text-bnb-silver/40 uppercase tracking-widest mb-2">Total Feedback</p>
            <p className="text-6xl font-black text-bnb-cream mb-4">{stats?.totalReviews || 0}</p>
            <div className="flex items-center gap-2 text-bnb-accent font-bold text-xs">
              <CheckCircle2 size={14} /> 100% Verified Stays
            </div>
          </div>

          <div className="p-8 rounded-[32px] glass-panel border-white/10 flex flex-col items-center text-center">
            <p className="text-sm font-bold text-bnb-silver/40 uppercase tracking-widest mb-2">Status</p>
            {stats?.isGuestFavorite ? (
              <>
                <div className="w-16 h-16 rounded-full bg-bnb-accent/20 flex items-center justify-center text-bnb-accent mb-4">
                  <Award size={32} />
                </div>
                <p className="text-xl font-bold text-bnb-cream tracking-tight">Guest Favorite</p>
                <p className="text-xs text-bnb-silver/40 mt-1">Top 5% of properties</p>
              </>
            ) : (
              <>
                <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center text-white/45 mb-4">
                  <Star size={32} />
                </div>
                <p className="text-xl font-bold text-bnb-cream tracking-tight">Standard Stay</p>
                <p className="text-xs text-bnb-silver/40 mt-1">Verified Residency</p>
              </>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-12">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/55" />
            <input
              type="text"
              placeholder="Search in reviews..."
              className="w-full pl-12 pr-6 py-4 bg-white/5 border border-white/5 rounded-2xl text-sm text-bnb-cream focus:ring-1 focus:ring-bnb-accent/50 outline-none transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="flex gap-4">
            <select
              className="bg-white/5 border border-white/5 rounded-2xl px-6 py-4 text-sm text-bnb-cream focus:ring-1 focus:ring-bnb-accent/50 outline-none"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
            >
              <option value="recent">Newest First</option>
              <option value="rating_high">Highest Rating</option>
              <option value="rating_low">Lowest Rating</option>
            </select>

            <select
              className="bg-white/5 border border-white/5 rounded-2xl px-6 py-4 text-sm text-bnb-cream focus:ring-1 focus:ring-bnb-accent/50 outline-none"
              value={filterRating || ''}
              onChange={(e) => setFilterRating(e.target.value ? Number(e.target.value) : null)}
            >
              <option value="">All Stars</option>
              <option value="5">5 Stars</option>
              <option value="4">4 Stars</option>
              <option value="3">3 Stars</option>
              <option value="2">2 Stars</option>
              <option value="1">1 Star</option>
            </select>
          </div>
        </div>

        {/* Reviews List */}
        <div className="space-y-8">
          {reviews.length === 0 ? (
            <div className="py-20 text-center">
              <MessageSquare className="w-12 h-12 text-white/40 mx-auto mb-4" />
              <p className="text-bnb-silver/40 font-bold uppercase tracking-widest text-xs">No reviews found matching your criteria</p>
            </div>
          ) : (
            reviews.map((review) => (
              <div key={review.id} className="p-10 rounded-[40px] glass-panel border-white/5 space-y-6 group hover:bg-white/[0.02] transition-all">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full border-2 border-bnb-accent/20 overflow-hidden">
                      <Image
                        src={review.user.profile_picture_url || `https://ui-avatars.com/api/?name=${review.user.name}`}
                        alt={review.user.name}
                        width={56}
                        height={56}
                        className="w-full h-full rounded-full object-cover"
                      />
                    </div>
                    <div>
                      <h3 className="font-bold text-bnb-cream text-lg">{review.user.name}</h3>
                      <div className="flex items-center gap-2 text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest mt-1">
                        <Calendar size={12} className="text-bnb-accent" />
                        {format(new Date(review.created_at), 'MMMM yyyy')}
                      </div>
                    </div>
                  </div>
                  <div className="bg-bnb-accent/10 px-4 py-2 rounded-full flex items-center gap-2">
                    <Star size={12} className="text-bnb-accent fill-bnb-accent" />
                    <span className="text-sm font-bold text-bnb-accent">{review.rating.toFixed(1)}</span>
                  </div>
                </div>

                <p className="text-bnb-silver/80 leading-relaxed text-lg italic">&ldquo;{review.comment}&rdquo;</p>

                {/* Host Replies */}
                {review.host_replies?.map((reply) => (
                  <div key={reply.id} className="ml-8 p-6 bg-white/5 rounded-[32px] border-l-4 border-bnb-accent space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full overflow-hidden">
                        <Image
                          src={reply.host.profile_picture_url || `https://ui-avatars.com/api/?name=Host`}
                          alt="Host"
                          width={32}
                          height={32}
                          className="w-full h-full rounded-full object-cover"
                        />
                      </div>
                      <span className="text-xs font-bold text-bnb-accent uppercase tracking-widest">Host Response</span>
                    </div>
                    <p className="text-bnb-silver/60 text-sm italic">&ldquo;{reply.content}&rdquo;</p>
                  </div>
                ))}

                <div className="pt-6 border-t border-white/5 flex items-center justify-between">
                  <button
                    onClick={() => handleHelpfulVote(review.id)}
                    className="flex items-center gap-2 text-[10px] font-bold text-bnb-silver/40 hover:text-bnb-accent uppercase tracking-widest transition-colors"
                  >
                    <ThumbsUp size={14} />
                    Helpful ({review._count.helpful_votes})
                  </button>
                  <div className="flex items-center gap-2 text-bnb-accent/60 uppercase tracking-widest">
                    <CheckCircle2 size={14} /> Verified Residency
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center gap-4 mt-16">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-8 py-4 bg-white/5 border border-white/5 rounded-2xl text-xs font-bold uppercase tracking-widest text-bnb-silver disabled:opacity-20 hover:bg-white/10 transition-all"
            >
              Previous
            </button>
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-8 py-4 bg-white/5 border border-white/5 rounded-2xl text-xs font-bold uppercase tracking-widest text-bnb-silver disabled:opacity-20 hover:bg-white/10 transition-all"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function CheckCircle2(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 22c5.523 0 9-4.477 9-10S17.523 2 12 2 3 6.477 3 12s3.477 10 9 10z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

export default function ReviewsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-bnb-dark flex items-center justify-center text-bnb-silver animate-pulse">
        Loading reviews...
      </div>
    }>
      <ReviewsPageContent />
    </Suspense>
  );
}
