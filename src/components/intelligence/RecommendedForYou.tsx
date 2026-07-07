'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useUnifiedAuth';
import api from '@/services/api';
import Image from 'next/image';
import Link from 'next/link';
import { Sparkles, Star, MapPin, ChevronRight, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';
import { clsx } from 'clsx';

interface RecommendedRoom {
  id: string;
  title: string;
  location: string;
  price_per_night: number;
  avg_rating: number | null;
  category: string | null;
  primary_image_url: string | null;
  reason: string;
}

interface RecommendedForYouProps {
  className?: string;
  limit?: number;
}

export const RecommendedForYou: React.FC<RecommendedForYouProps> = ({
  className,
  limit = 4,
}) => {
  const { user, token } = useAuth();

  const { data, isLoading, isError } = useQuery<RecommendedRoom[]>({
    queryKey: ['recommendations', user?.id, limit],
    queryFn: async () => {
      const res = await api.get(`/recommendations?limit=${limit}`);
      return res.data?.data ?? [];
    },
    enabled: !!user && !!token,
    staleTime: 1000 * 60 * 5, // 5 minutes cache
    retry: 1,
  });

  // Don't render anything if unauthenticated
  if (!user || !token) return null;

  // Loading skeleton
  if (isLoading) {
    return (
      <div className={clsx('space-y-6', className)}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-white/5 animate-pulse" />
          <div className="h-5 w-48 rounded-lg bg-white/5 animate-pulse" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(limit)].map((_, i) => (
            <div key={i} className="rounded-3xl bg-white/5 animate-pulse aspect-[3/4]" />
          ))}
        </div>
      </div>
    );
  }

  // Error or no results — render nothing (fail silently)
  if (isError || !data || data.length === 0) return null;

  return (
    <div className={clsx('space-y-6', className)}>
      {/* Section Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-bnb-accent/10 flex items-center justify-center text-bnb-accent">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-bnb-cream tracking-tight">Recommended for You</h2>
            <p className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest">
              Based on your booking history
            </p>
          </div>
        </div>
        <Link
          href="/rooms"
          className="text-[10px] font-bold text-bnb-accent uppercase tracking-widest flex items-center gap-1 hover:gap-2 transition-all"
        >
          View all <ChevronRight className="w-3 h-3" />
        </Link>
      </div>

      {/* Rooms Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {data.map((room, i) => (
          <motion.div
            key={room.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07, duration: 0.4 }}
          >
            <Link href={`/rooms/${room.id}`} className="group block">
              <div className="relative rounded-3xl overflow-hidden aspect-[3/4] bg-white/5 mb-3">
                {room.primary_image_url ? (
                  <Image
                    src={room.primary_image_url}
                    alt={room.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 768px) 50vw, 25vw"
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-bnb-accent/20 to-bnb-secondary/40 flex items-center justify-center">
                    <TrendingUp className="w-8 h-8 text-bnb-accent/40" />
                  </div>
                )}

                {/* Category pill */}
                {room.category && (
                  <div className="absolute top-3 left-3">
                    <span className="px-2 py-0.5 rounded-full bg-black/40 backdrop-blur-md text-[9px] font-bold text-white uppercase tracking-wider">
                      {room.category}
                    </span>
                  </div>
                )}

                {/* Rating badge */}
                {room.avg_rating && (
                  <div className="absolute top-3 right-3 flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/40 backdrop-blur-md">
                    <Star className="w-2.5 h-2.5 text-bnb-accent fill-bnb-accent" />
                    <span className="text-[9px] font-bold text-white">{room.avg_rating.toFixed(1)}</span>
                  </div>
                )}

                {/* AI reason tag at bottom */}
                <div className="absolute bottom-0 inset-x-0 p-3 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <div className="flex items-center gap-1">
                    <Sparkles className="w-2.5 h-2.5 text-bnb-accent flex-shrink-0" />
                    <p className="text-[9px] font-semibold text-white/90 leading-tight line-clamp-2">
                      {room.reason}
                    </p>
                  </div>
                </div>
              </div>

              {/* Card Info */}
              <div className="space-y-0.5 px-0.5">
                <p className="text-sm font-bold text-bnb-cream truncate group-hover:text-bnb-accent transition-colors">
                  {room.title}
                </p>
                <div className="flex items-center gap-1 text-bnb-silver/50">
                  <MapPin className="w-2.5 h-2.5 flex-shrink-0" />
                  <p className="text-[10px] truncate">{room.location}</p>
                </div>
                <p className="text-xs font-bold text-bnb-cream pt-0.5">
                  <span className="text-bnb-accent">${room.price_per_night}</span>
                  <span className="text-bnb-silver/40 font-normal"> / night</span>
                </p>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
