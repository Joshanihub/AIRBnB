'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { RoomCard } from '@/components/rooms/RoomCard';
import axios from 'axios';
import { Heart, Home, ArrowLeft, Filter, Grid, List, Search, SortAsc, Share2, X, Check } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';

interface SavedItem {
  id: number;
  room: any;
  saved_at: string;
  category?: string;
}

interface Category {
  id: string;
  name: string;
  count: number;
  color: string;
}

export default function SavedPage() {
  const { token, user } = useAuth();
  const [savedItems, setSavedItems] = useState<SavedItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<SavedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'recent' | 'price' | 'rating'>('recent');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedItems, setSelectedItems] = useState<number[]>([]);
  const [showShareModal, setShowShareModal] = useState(false);

  useEffect(() => {
    if (token) {
      fetchSavedItems();
    }
  }, [token]);

  useEffect(() => {
    filterAndSortItems();
  }, [savedItems, searchQuery, selectedCategory, sortBy]);

  const fetchSavedItems = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/v1/rooms/saved', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSavedItems(res.data);
    } catch (error) {
      console.error('Error fetching saved items', error);
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortItems = () => {
    let filtered = [...savedItems];
    
    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(item => item.category === selectedCategory);
    }
    
    // Filter by search
    if (searchQuery) {
      filtered = filtered.filter(item => 
        item.room.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.room.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    // Sort
    switch (sortBy) {
      case 'recent':
        filtered.sort((a, b) => new Date(b.saved_at).getTime() - new Date(a.saved_at).getTime());
        break;
      case 'price':
        filtered.sort((a, b) => a.room.price_per_night - b.room.price_per_night);
        break;
      case 'rating':
        filtered.sort((a, b) => (b.room.avgRating || 0) - (a.room.avgRating || 0));
        break;
    }
    
    setFilteredItems(filtered);
  };

  const categories: Category[] = [
    { id: 'all', name: 'All Items', count: savedItems.length, color: 'bg-bnb-accent' },
    { id: 'favorite', name: 'Favorites', count: savedItems.filter(i => i.category === 'favorite').length, color: 'bg-red-500' },
    { id: 'wishlist', name: 'Wishlist', count: savedItems.filter(i => i.category === 'wishlist').length, color: 'bg-blue-500' },
    { id: 'trip-planning', name: 'Trip Planning', count: savedItems.filter(i => i.category === 'trip-planning').length, color: 'bg-green-500' },
  ];

  const toggleItemSelection = (itemId: number) => {
    setSelectedItems(prev => 
      prev.includes(itemId) 
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  const removeSelectedItems = async () => {
    try {
      await Promise.all(
        selectedItems.map(itemId => 
          axios.delete(`http://localhost:5000/api/v1/rooms/${itemId}/save`, {
            headers: { Authorization: `Bearer ${token}` }
          })
        )
      );
      setSavedItems(prev => prev.filter(item => !selectedItems.includes(item.room.id)));
      setSelectedItems([]);
    } catch (error) {
      console.error('Error removing items', error);
    }
  };

  const shareSelectedItems = () => {
    const shareData = {
      title: 'My Saved Stays',
      text: `Check out ${selectedItems.length} amazing places I found on BNB`,
      url: `${window.location.origin}/saved?items=${selectedItems.join(',')}`
    };
    
    if (navigator.share) {
      navigator.share(shareData);
    } else {
      navigator.clipboard.writeText(shareData.url);
      alert('Share link copied to clipboard!');
    }
    setShowShareModal(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-bnb-dark pt-32 px-6 flex justify-center">
        <div className="animate-pulse text-bnb-silver">Loading your favorites...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bnb-dark pt-32 pb-20 px-6 sm:px-10 lg:px-16">
      <div className="max-w-[1400px] mx-auto">
        <div className="flex items-center justify-between mb-12">
          <div className="flex items-center gap-4">
            <Link href="/rooms" className="p-3 bg-white/5 hover:bg-white/10 rounded-full transition-colors">
              <ArrowLeft className="w-5 h-5 text-bnb-cream" />
            </Link>
            <h1 className="text-4xl font-bold text-bnb-cream tracking-tighter">Saved Stays</h1>
            <div className="bg-bnb-accent/10 px-3 py-1 rounded-full">
              <span className="text-sm font-bold text-bnb-accent">{savedItems.length} items</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              className="btn-glass px-4 py-2"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="w-4 h-4" />
            </Button>
            <div className="flex bg-black/20 p-1 rounded-xl border border-white/5">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg transition-all ${
                  viewMode === 'grid' ? 'bg-bnb-accent text-white' : 'text-bnb-silver/40'
                }`}
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition-all ${
                  viewMode === 'list' ? 'bg-bnb-accent text-white' : 'text-bnb-silver/40'
                }`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Filters Section */}
        {showFilters && (
          <div className="glass-panel p-6 rounded-2xl mb-8 border-white/5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-bnb-silver/40" />
                <input
                  type="text"
                  placeholder="Search saved items..."
                  className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/5 rounded-xl text-sm focus:ring-1 focus:ring-bnb-accent/50 outline-none"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              {/* Categories */}
              <div className="flex gap-2 flex-wrap">
                {categories.map(category => (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                      selectedCategory === category.id
                        ? 'bg-bnb-accent text-white'
                        : 'bg-white/5 text-bnb-silver/60 hover:bg-white/10'
                    }`}
                  >
                    {category.name} ({category.count})
                  </button>
                ))}
              </div>

              {/* Sort */}
              <select
                className="bg-white/5 border border-white/5 rounded-xl px-4 py-3 text-sm text-bnb-cream focus:ring-1 focus:ring-bnb-accent/50 outline-none"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
              >
                <option value="recent">Most Recent</option>
                <option value="price">Price: Low to High</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>

            {/* Bulk Actions */}
            {selectedItems.length > 0 && (
              <div className="flex items-center justify-between mt-6 pt-6 border-t border-white/5">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-bnb-cream">
                    {selectedItems.length} items selected
                  </span>
                  <button
                    onClick={() => setSelectedItems([])}
                    className="text-bnb-silver/40 hover:text-bnb-cream transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex gap-3">
                  <Button
                    variant="ghost"
                    className="btn-glass px-4 py-2"
                    onClick={() => setShowShareModal(true)}
                  >
                    <Share2 className="w-4 h-4 mr-2" />
                    Share
                  </Button>
                  <Button
                    variant="danger"
                    className="bg-red-500 hover:bg-red-600 px-4 py-2"
                    onClick={removeSelectedItems}
                  >
                    Remove Selected
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}

        {filteredItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 text-center">
            <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-6">
              <Heart className="w-10 h-10 text-bnb-silver/20" />
            </div>
            <h2 className="text-2xl font-bold text-bnb-cream mb-2">
              {savedItems.length === 0 ? 'No saved stays yet' : 'No items match your filters'}
            </h2>
            <p className="text-bnb-silver/60 mb-8 max-w-sm">
              {savedItems.length === 0 
                ? 'Tap the heart icon on any property to save it here for later.'
                : 'Try adjusting your filters or search query.'
              }
            </p>
            {savedItems.length === 0 && (
              <Link href="/rooms" className="btn-primary px-8 py-3 rounded-xl flex items-center gap-2">
                <Home className="w-4 h-4" /> Start Browsing
              </Link>
            )}
          </div>
        ) : (
          <div className={`grid gap-8 ${
            viewMode === 'grid' 
              ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' 
              : 'grid-cols-1'
          }`}>
            {filteredItems.map((item) => (
              <div key={item.id} className="relative group">
                <div className="absolute top-3 left-3 z-10">
                  <input
                    type="checkbox"
                    checked={selectedItems.includes(item.room.id)}
                    onChange={() => toggleItemSelection(item.room.id)}
                    className="w-5 h-5 rounded border-2 border-bnb-accent bg-bnb-dark text-bnb-accent focus:ring-bnb-accent focus:ring-2"
                  />
                </div>
                <div className="absolute top-3 right-3 z-10">
                  <span className="bg-bnb-accent/90 text-white text-xs px-2 py-1 rounded-full font-bold">
                    {new Date(item.saved_at).toLocaleDateString()}
                  </span>
                </div>
                <RoomCard room={item.room} />
              </div>
            ))}
          </div>
        )}

        {/* Share Modal */}
        {showShareModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9998] flex items-center justify-center p-6" onClick={() => setShowShareModal(false)}>
            <div className="glass-panel p-8 rounded-2xl max-w-md w-full" onClick={(e) => e.stopPropagation()}>
              <h3 className="text-xl font-bold text-bnb-cream mb-4">Share Saved Items</h3>
              <p className="text-bnb-silver/60 mb-6">
                Share {selectedItems.length} saved places with friends
              </p>
              <div className="flex gap-3">
                <Button
                  variant="ghost"
                  className="flex-1 btn-glass"
                  onClick={() => setShowShareModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  className="flex-1 btn-primary"
                  onClick={shareSelectedItems}
                >
                  <Share2 className="w-4 h-4 mr-2" />
                  Share Now
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
