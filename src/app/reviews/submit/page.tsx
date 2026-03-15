'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/hooks/useUnifiedAuth';
import api from '@/services/api';
import Image from 'next/image';
import { Star, CheckCircle, Loader2, ArrowLeft } from 'lucide-react';

const CATEGORY_LABELS = [
  { key: 'cleanliness', label: 'Cleanliness' },
  { key: 'accuracy', label: 'Accuracy' },
  { key: 'communication', label: 'Communication' },
  { key: 'location', label: 'Location' },
  { key: 'checkin', label: 'Check-in' },
  { key: 'value', label: 'Value' },
];

const QUICK_TAGS = [
  'Great location', 'Super clean', 'Host was responsive',
  'Good value', 'Perfect check-in', 'Exactly as described',
  'Peaceful & quiet', 'Great amenities', 'Would stay again',
];

function StarRating({ value, onChange, size = 'md' }: { value: number; onChange: (v: number) => void; size?: 'sm' | 'md' | 'lg' }) {
  const [hovered, setHovered] = useState(0);
  const sz = size === 'lg' ? 'w-10 h-10' : size === 'md' ? 'w-7 h-7' : 'w-5 h-5';
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(star => (
        <button
          key={star}
          type="button"
          onMouseEnter={() => setHovered(star)}
          onMouseLeave={() => setHovered(0)}
          onClick={() => onChange(star)}
          className="transition-transform hover:scale-110"
        >
          <Star
            className={`${sz} transition-colors ${
              star <= (hovered || value)
                ? 'fill-yellow-400 text-yellow-400'
                : 'text-bnb-silver/20 fill-transparent'
            }`}
          />
        </button>
      ))}
    </div>
  );
}

function SubmitReviewContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, token } = useAuth();

  const bookingId = searchParams?.get('booking');
  const roomId = searchParams?.get('room');

  const [booking, setBooking] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const [overallRating, setOverallRating] = useState(0);
  const [categoryRatings, setCategoryRatings] = useState<Record<string, number>>({});
  const [comment, setComment] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const loadBooking = useCallback(async () => {
    setLoading(true);
    try {
      if (bookingId) {
        const res = await api.get(`/bookings/${bookingId}`);
        setBooking(res.data);
      } else if (roomId) {
        // Find a completed booking for this room
        const bookingsRes = await api.get('/bookings');
        const completed = bookingsRes.data?.find(
          (b: any) => String(b.room_id) === roomId && (b.status === 'checked_out' || b.status === 'completed')
        );
        if (completed) {
          setBooking(completed);
        } else {
          setError('No completed booking found for this property.');
        }
      }
    } catch {
      setError('Could not load booking details.');
    } finally {
      setLoading(false);
    }
  }, [bookingId, roomId]);

  useEffect(() => {
    if (!token) { router.push('/login?redirect=/reviews/submit'); return; }
    if (!bookingId && !roomId) { router.push('/my-bookings'); return; }
    loadBooking();
  }, [token, bookingId, roomId, loadBooking, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (overallRating === 0) {
      setError('Please give an overall rating.');
      return;
    }
    if (!comment.trim() || comment.trim().length < 10) {
      setError('Please write at least 10 characters in your review.');
      return;
    }
    const targetRoomId = booking?.room_id || booking?.Room?.id || roomId;
    if (!targetRoomId) {
      setError('Could not determine property ID.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const fullComment = [
        selectedTags.length > 0 ? `[${selectedTags.join(', ')}]` : '',
        comment.trim()
      ].filter(Boolean).join('\n\n');

      await api.post(`/reviews/rooms/${targetRoomId}`, {
        rating: overallRating,
        comment: fullComment,
        category_ratings: categoryRatings,
      });
      setSubmitted(true);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to submit review. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-bnb-dark flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-bnb-accent animate-spin" />
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-bnb-dark flex items-center justify-center px-6">
        <div className="glass-panel rounded-2xl p-10 max-w-md w-full text-center border border-green-500/20">
          <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-green-400" />
          </div>
          <h2 className="text-2xl font-bold text-bnb-cream mb-3">Thank you!</h2>
          <p className="text-bnb-silver/60 text-sm mb-6 leading-relaxed">
            Your review has been submitted. Reviews help build trust in our community and help other guests make great choices.
          </p>
          <div className="flex gap-3">
            <button onClick={() => router.push('/my-bookings')} className="flex-1 py-3 border border-white/10 rounded-xl text-bnb-silver hover:text-bnb-cream font-semibold text-sm transition-colors">
              My Bookings
            </button>
            <button onClick={() => router.push('/rooms')} className="flex-1 py-3 bg-bnb-accent text-white rounded-xl font-semibold text-sm hover:bg-bnb-accent/90 transition-colors">
              Explore More
            </button>
          </div>
        </div>
      </div>
    );
  }

  const roomImage = booking?.Room?.images?.[0]?.image_url || booking?.room?.images?.[0]?.image_url;
  const roomName = booking?.Room?.name || booking?.room?.name || 'Your Stay';

  return (
    <div className="min-h-screen bg-bnb-dark pt-28 pb-16 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto">
        <button onClick={() => router.back()} className="flex items-center gap-2 text-bnb-silver/50 hover:text-bnb-accent mb-6 text-sm font-medium transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        <h1 className="text-3xl font-bold text-bnb-cream mb-2">How was your stay?</h1>
        <p className="text-bnb-silver/50 text-sm mb-8">Your honest review helps hosts improve and helps guests choose well.</p>

        {/* Property preview */}
        {booking && (
          <div className="flex items-center gap-4 glass-panel rounded-2xl p-4 border border-white/5 mb-8">
            {roomImage ? (
              <div className="relative w-16 h-16 rounded-xl overflow-hidden flex-shrink-0">
                <Image src={roomImage} alt={roomName} fill className="object-cover" sizes="64px" />
              </div>
            ) : (
              <div className="w-16 h-16 rounded-xl bg-white/5 flex-shrink-0" />
            )}
            <div>
              <p className="font-semibold text-bnb-cream">{roomName}</p>
              <p className="text-bnb-silver/40 text-xs mt-0.5">
                {new Date(booking.check_in).toLocaleDateString()} — {new Date(booking.check_out).toLocaleDateString()}
              </p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Overall Rating */}
          <div className="glass-panel rounded-2xl p-6 border border-white/5">
            <h3 className="font-bold text-bnb-cream mb-4">Overall Rating *</h3>
            <StarRating value={overallRating} onChange={setOverallRating} size="lg" />
            {overallRating > 0 && (
              <p className="text-bnb-silver/50 text-sm mt-3">
                {['', 'Terrible', 'Poor', 'Okay', 'Good', 'Excellent'][overallRating]}
              </p>
            )}
          </div>

          {/* Category Ratings */}
          <div className="glass-panel rounded-2xl p-6 border border-white/5">
            <h3 className="font-bold text-bnb-cream mb-5">Rate Specific Aspects</h3>
            <div className="space-y-4">
              {CATEGORY_LABELS.map(cat => (
                <div key={cat.key} className="flex items-center justify-between">
                  <span className="text-sm text-bnb-silver/70 font-medium">{cat.label}</span>
                  <StarRating
                    value={categoryRatings[cat.key] || 0}
                    onChange={v => setCategoryRatings(prev => ({ ...prev, [cat.key]: v }))}
                    size="sm"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Quick Tags */}
          <div className="glass-panel rounded-2xl p-6 border border-white/5">
            <h3 className="font-bold text-bnb-cream mb-4">Quick Highlights (optional)</h3>
            <div className="flex flex-wrap gap-2">
              {QUICK_TAGS.map(tag => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTags(prev =>
                    prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
                  )}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                    selectedTags.includes(tag)
                      ? 'bg-bnb-accent border-bnb-accent text-white'
                      : 'bg-white/5 border-white/10 text-bnb-silver/70 hover:border-white/20'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Written Review */}
          <div className="glass-panel rounded-2xl p-6 border border-white/5">
            <h3 className="font-bold text-bnb-cream mb-2">Your Review *</h3>
            <p className="text-bnb-silver/40 text-xs mb-4">Share your experience to help future guests</p>
            <textarea
              value={comment}
              onChange={e => setComment(e.target.value)}
              required
              minLength={10}
              rows={5}
              placeholder="Tell guests what you loved, what could be better, and anything they should know before booking..."
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-bnb-cream placeholder:text-bnb-silver/30 outline-none focus:border-bnb-accent/50 transition-colors text-sm resize-none"
            />
            <div className="flex justify-between mt-2 text-xs">
              <span className={comment.length < 10 ? 'text-red-400/60' : 'text-bnb-silver/40'}>{comment.length} chars (min 10)</span>
              <span className="text-bnb-silver/30">Reviews are public</span>
            </div>
          </div>

          {error && (
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              {error}
            </div>
          )}

          <div className="flex gap-3">
            <button type="button" onClick={() => router.back()} className="flex-1 py-3.5 border border-white/10 rounded-xl text-bnb-silver hover:text-bnb-cream font-semibold text-sm transition-colors">
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || overallRating === 0 || comment.length < 10}
              className="flex-1 py-3.5 bg-bnb-accent text-white rounded-xl font-semibold text-sm hover:bg-bnb-accent/90 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Star className="w-4 h-4" />}
              {submitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function SubmitReviewPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-bnb-dark flex items-center justify-center"><Loader2 className="w-8 h-8 text-bnb-accent animate-spin" /></div>}>
      <SubmitReviewContent />
    </Suspense>
  );
}
