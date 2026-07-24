'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui';

interface AiSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AiSearchModal({ isOpen, onClose }: AiSearchModalProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState('');

  // Reset state when opened
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setError('');
      setIsSearching(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsSearching(true);
    setError('');

    try {
      // In a real implementation, you might want to call the backend here 
      // OR pass the query to the search page which will call the backend.
      // We will redirect to the search page with the AI query param.
      // The search page can then hit our new backend endpoint `POST /api/v1/rooms/ai-search`.
      
      const searchParams = new URLSearchParams();
      searchParams.set('ai_query', query);
      
      router.push(`/rooms?${searchParams.toString()}`);
      onClose();
    } catch (err) {
      setError('Failed to perform AI search. Please try again.');
      setIsSearching(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-white dark:bg-gray-900 rounded-3xl shadow-2xl overflow-hidden animate-in slide-in-from-top-4 duration-300 mx-4 border border-brand-primary/20">
        <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-gradient-to-r from-brand-primary/5 to-transparent">
          <h2 className="text-xl font-bold flex items-center gap-2 text-brand-primary">
            <Search className="h-5 w-5" />
            Natural language search
          </h2>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSearch} className="p-6">
          <p className="text-gray-600 dark:text-gray-300 mb-6 text-lg">
            Describe your perfect stay in English or Swahili and Hearth will translate it into search filters.
          </p>
          
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              {isSearching ? (
                <Loader2 className="h-6 w-6 text-brand-primary animate-spin" />
              ) : (
                <Search className="h-6 w-6 text-gray-400" />
              )}
            </div>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search stays naturally (e.g., quiet studio in Nairobi under 3000 KES)"
              className="w-full pl-12 pr-4 py-5 bg-gray-50 dark:bg-gray-800 border-2 border-transparent focus:border-brand-primary focus:bg-white dark:focus:bg-gray-900 rounded-2xl text-lg outline-none transition-all shadow-inner"
              autoFocus
              disabled={isSearching}
            />
          </div>

          {error && (
            <p className="mt-4 text-red-500 text-sm">{error}</p>
          )}

          <div className="mt-8 flex justify-end gap-3">
            <Button 
              type="button" 
              variant="outline" 
              onClick={onClose}
              disabled={isSearching}
            >
              Cancel
            </Button>
            <Button 
              type="submit"
              disabled={!query.trim() || isSearching}
              className="bg-brand-primary hover:bg-brand-primary-dark text-white px-8"
            >
              {isSearching ? 'Searching...' : 'Find my stay'}
            </Button>
          </div>
        </form>
        
        <div className="bg-gray-50 dark:bg-gray-800/50 p-4 border-t border-gray-100 dark:border-gray-800">
          <p className="text-sm text-gray-500 font-medium mb-2">Try asking for:</p>
          <div className="flex flex-wrap gap-2">
            {[
              "Cozy cabin near the mountains",
              "Luxury villa in Mombasa with a pool",
              "Pet-friendly apartment under 4000 KES"
            ].map(suggestion => (
              <button
                key={suggestion}
                type="button"
                onClick={() => setQuery(suggestion)}
                className="text-xs px-3 py-1.5 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-full hover:border-brand-primary hover:text-brand-primary transition-colors text-left"
              >
                "{suggestion}"
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
