'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';

interface Photo {
  url: string;
  category: string;
  caption?: string;
}

interface RoomGalleryProps {
  photos: Photo[];
}

export const RoomGallery: React.FC<RoomGalleryProps> = ({ photos }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  const categories = ['All', ...Array.from(new Set(photos.map(p => p.category)))];
  const filteredPhotos = selectedCategory === 'All' ? photos : photos.filter(p => p.category === selectedCategory);

  return (
    <section className="relative">
      {/* Hero Grid (Desktop) */}
      <div className="hidden md:grid grid-cols-4 grid-rows-2 gap-2 h-[500px] rounded-bnb overflow-hidden relative group">
        <div className="col-span-2 row-span-2 relative cursor-pointer" onClick={() => setIsViewerOpen(true)}>
          <Image
            src={photos[0].url}
            alt="Main room view"
            fill
            className="object-cover hover:brightness-90 transition-all"
            priority
          />
        </div>
        {photos.slice(1, 5).map((photo, i) => (
          <div key={i} className="relative cursor-pointer" onClick={() => setIsViewerOpen(true)}>
            <Image
              src={photo.url}
              alt={`Room view ${i+2}`}
              fill
              className="object-cover hover:brightness-90 transition-all"
            />
          </div>
        ))}
        <button
          onClick={() => setIsViewerOpen(true)}
          className="absolute bottom-6 right-6 bg-white border border-brand-dark px-4 py-2 rounded-lg font-semibold shadow-md hover:bg-surface-hover transition-colors"
        >
          Show all photos
        </button>
      </div>

      {/* Full Screen Viewer */}
      <AnimatePresence>
        {isViewerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[2000] bg-white flex flex-col"
          >
            <header className="p-6 flex justify-between items-center bg-white sticky top-0">
              <button onClick={() => setIsViewerOpen(false)} className="text-3xl p-2 hover:bg-surface-hover rounded-full">✕</button>
              <div className="flex gap-2">
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                      selectedCategory === cat ? 'bg-brand-dark text-white' : 'border border-surface-border hover:border-brand-dark'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <div className="w-10" /> {/* Spacer */}
            </header>

            <main className="flex-1 overflow-y-auto p-6 md:p-12">
              <div className="max-w-4xl mx-auto columns-1 md:columns-2 gap-4 space-y-4">
                {filteredPhotos.map((photo, i) => (
                  <motion.div
                    layout
                    key={photo.url}
                    className="relative break-inside-avoid rounded-lg overflow-hidden"
                  >
                    <img
                      src={photo.url}
                      alt={photo.caption || 'Room image'}
                      className="w-full h-auto"
                      loading="lazy"
                    />
                    {photo.caption && (
                      <div className="p-3 bg-white text-sm text-brand-gray">{photo.caption}</div>
                    )}
                  </motion.div>
                ))}
              </div>
            </main>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
