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

  const openViewer = (index: number) => {
    setCurrentIndex(index);
    setIsViewerOpen(true);
  };

  const closeViewer = () => {
    setIsViewerOpen(false);
  };

  const nextPhoto = () => {
    if (currentIndex < filteredPhotos.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const prevPhoto = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  return (
    <section className="relative">
      {/* Category Filter */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-bnb-cream">Photo Gallery</h2>
        <div className="flex gap-2">
          {categories.map(category => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedCategory === category 
                  ? 'bg-bnb-accent text-white' 
                  : 'bg-white/10 text-bnb-silver hover:bg-bnb-accent/10'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Photos Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {filteredPhotos.map((photo, index) => (
          <div 
            key={photo.url} 
            className="relative aspect-square rounded-xl overflow-hidden border border-white/10 cursor-pointer hover:border-bnb-accent/30 transition-all"
            onClick={() => openViewer(index)}
          >
            <img
              src={photo.url}
              alt={`Photo ${index + 1}`}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/40 bg-gradient-to-t from-transparent via-transparent to-transparent opacity-0 group-hover:opacity-75 transition-opacity">
              <div className="absolute bottom-2 left-2 text-white text-xs">
                Photo {index + 1}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Photo Viewer Modal */}
      {isViewerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
          <div className="relative max-w-4xl max-h-[90vh] bg-white rounded-lg">
            <button
              onClick={closeViewer}
              className="absolute top-4 right-4 text-white/80 hover:text-white bg-black/60 rounded-full p-2 z-10"
            >
              ✕
            </button>
            <div className="p-4">
              <img
                src={filteredPhotos[currentIndex]?.url}
                alt={`Photo ${currentIndex + 1}`}
                className="w-full max-h-[70vh] object-contain rounded-lg"
              />
              <div className="flex justify-between items-center mt-4">
                <button
                  onClick={prevPhoto}
                  disabled={currentIndex === 0}
                  className="text-white/80 hover:bg-white/20 rounded-full p-2 disabled:opacity-50"
                >
                  ←
                </button>
                <span className="text-white/80 text-sm">
                  {currentIndex + 1} / {filteredPhotos.length}
                </span>
                <button
                  onClick={nextPhoto}
                  disabled={currentIndex === filteredPhotos.length - 1}
                  className="text-white/80 hover:bg-white/20 rounded-full p-2 disabled:opacity-50"
                >
                  →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
