'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, MapPin, Calendar, Users, Sparkles, TrendingUp, Compass } from 'lucide-react';
import { clsx } from 'clsx';

interface MobileHeroProps {
  onSearchClick?: () => void;
}

export function MobileHero({ onSearchClick }: MobileHeroProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  const slides = [
    {
      image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&h=1200&fit=crop',
      title: 'Find Your Perfect Stay',
      subtitle: 'Discover unique homes around the world',
    },
    {
      image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&h=1200&fit=crop',
      title: 'Experience Luxury',
      subtitle: 'Premium stays for unforgettable moments',
    },
    {
      image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&h=1200&fit=crop',
      title: 'Adventure Awaits',
      subtitle: 'Explore breathtaking destinations',
    },
  ];

  // Auto-advance slides
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  // Hide on scroll
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY < 100) {
        setIsVisible(true);
      } else if (currentScrollY > lastScrollY + 50) {
        setIsVisible(false);
      } else if (currentScrollY < lastScrollY - 50) {
        setIsVisible(true);
      }
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  return (
    <section className="mobile-hero md:hidden">
      {/* Background Slides */}
      <div className="absolute inset-0">
        {slides.map((slide, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ 
              opacity: currentSlide === index ? 1 : 0,
              scale: currentSlide === index ? 1 : 1.1
            }}
            transition={{ duration: 1 }}
            className="absolute inset-0"
          >
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${slide.image})` }}
            />
          </motion.div>
        ))}
        <div className="absolute inset-0 bg-gradient-to-b from-bnb-dark/40 via-bnb-dark/20 to-bnb-dark" />
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col h-full">
        {/* Top Section - Minimal */}
        <div className="flex-1 flex items-center justify-center px-6 pt-20">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
              className="text-center"
            >
              <h1 className="text-3xl font-black text-bnb-cream mb-2 tracking-tight">
                {slides[currentSlide].title}
              </h1>
              <p className="text-sm text-bnb-silver/80">
                {slides[currentSlide].subtitle}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Slide Indicators */}
        <div className="flex justify-center gap-2 mb-6">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={clsx(
                'w-2 h-2 rounded-full transition-all duration-300',
                currentSlide === index 
                  ? 'w-6 bg-bnb-accent' 
                  : 'bg-white/30'
              )}
            />
          ))}
        </div>

        {/* Search Bar */}
        <div className="px-4 pb-6">
          <Link href="/explore" className="block">
            <motion.div
              whileTap={{ scale: 0.98 }}
              className="bg-bnb-dark/90 backdrop-blur-xl rounded-2xl p-4 border border-white/10"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-bnb-accent/20 flex items-center justify-center">
                  <Search className="w-5 h-5 text-bnb-accent" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-bnb-cream">Where to?</p>
                  <p className="text-xs text-bnb-silver/60">Anywhere · Any week · Add guests</p>
                </div>
              </div>

              {/* Quick Categories */}
              <div className="flex gap-2 mt-3 pt-3 border-t border-white/5 overflow-x-auto scrollbar-hide">
                {[
                  { icon: Sparkles, label: 'Iconic' },
                  { icon: TrendingUp, label: 'Trending' },
                  { icon: Compass, label: 'Explore' },
                ].map((cat) => (
                  <div
                    key={cat.label}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white/5 rounded-full text-xs text-bnb-silver whitespace-nowrap"
                  >
                    <cat.icon className="w-3 h-3" />
                    {cat.label}
                  </div>
                ))}
              </div>
            </motion.div>
          </Link>
        </div>

        {/* Safe Area Padding */}
        <div className="h-safe-area-inset-bottom" />
      </div>
    </section>
  );
}

// Mobile Search Hero Variant
export function MobileSearchHero() {
  return (
    <section className="md:hidden bg-bnb-dark pt-20 pb-4">
      <div className="px-4">
        {/* Search Input */}
        <Link href="/explore" className="block">
          <motion.div
            whileTap={{ scale: 0.98 }}
            className="bg-bnb-glass/30 rounded-2xl p-4 border border-bnb-silver/20"
          >
            <div className="flex items-center gap-3">
              <Search className="w-5 h-5 text-bnb-silver/60" />
              <span className="text-sm text-bnb-silver/60">Search destinations</span>
            </div>
          </motion.div>
        </Link>

        {/* Quick Date Selection */}
        <div className="flex gap-2 mt-3 overflow-x-auto scrollbar-hide -mx-4 px-4">
          {['This weekend', 'Next week', 'This month'].map((option) => (
            <button
              key={option}
              className="px-4 py-2 bg-bnb-glass/60 rounded-full text-xs text-bnb-text-secondary whitespace-nowrap border border-bnb-silver/30"
            >
              {option}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

// Mobile Landing Page Hero
export function MobileLandingHero() {
  return (
    <section className="md:hidden relative min-h-[85vh] flex flex-col bg-bnb-dark overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0">
        <div
          className="absolute inset-0 bg-cover bg-center scale-110"
          style={{
            backgroundImage: 'url("https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&h=1200&fit=crop")',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-bnb-dark/60 via-bnb-dark/40 to-bnb-dark" />
      </div>

      {/* Content */}
      <div className="relative z-10 flex-1 flex flex-col justify-center px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h1 className="text-4xl font-black text-bnb-cream mb-4 tracking-tight leading-tight">
            Find your next
            <br />
            <span className="text-bnb-accent">adventure</span>
          </h1>
          <p className="text-base text-bnb-silver/80 mb-8 max-w-xs">
            Discover unique stays and experiences curated just for you.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col gap-3">
            <Link href="/explore">
              <motion.button
                whileTap={{ scale: 0.96 }}
                className="w-full py-4 bg-bnb-accent text-white font-bold rounded-xl"
              >
                Start Exploring
              </motion.button>
            </Link>
            <Link href="/rooms">
              <motion.button
                whileTap={{ scale: 0.96 }}
                className="w-full py-4 bg-white/10 backdrop-blur text-bnb-cream font-bold rounded-xl border border-white/10"
              >
                View Stays
              </motion.button>
            </Link>
          </div>
        </motion.div>
      </div>

      {/* Bottom Stats */}
      <div className="relative z-10 px-6 pb-8 pt-4">
        <div className="flex justify-around text-center">
          {[
            { value: '10K+', label: 'Properties' },
            { value: '50+', label: 'Countries' },
            { value: '4.9', label: 'Rating' },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="text-xl font-bold text-bnb-cream">{stat.value}</p>
              <p className="text-xs text-bnb-silver/60">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}