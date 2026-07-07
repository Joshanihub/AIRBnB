'use client';

import { useState, useRef, useCallback, FormEvent } from 'react';
import { Sparkles, ArrowRight, Loader2, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';

interface AiSearchInputProps {
  onSearch?: (query: string, results?: unknown[]) => void;
  className?: string;
  initialQuery?: string;
  variant?: 'default' | 'minimal';
}

interface AiSearchResult {
  rooms: unknown[];
  interpretation: string;
  query: string;
}

/**
 * AI-powered search input — sends natural language queries to the backend AI search endpoint.
 * Debounces input and shows live suggestions as the user types.
 */
export function AiSearchInput({ onSearch, className = '', initialQuery = '', variant = 'default' }: AiSearchInputProps) {
  const [query, setQuery] = useState(initialQuery);
  const [submittedQuery, setSubmittedQuery] = useState('');
  const router = useRouter();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Live search suggestions (debounced, min 3 chars)
  const { data, isFetching } = useQuery<AiSearchResult>({
    queryKey: ['ai-search-suggestions', submittedQuery],
    queryFn: async () => {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/v1/rooms/search/ai?q=${encodeURIComponent(submittedQuery)}&limit=5`,
        { credentials: 'include' }
      );
      if (!res.ok) throw new Error('AI search failed');
      const json = await res.json();
      return json.data;
    },
    enabled: submittedQuery.length >= 3,
    staleTime: 1000 * 30,
    retry: 1,
  });

  const handleChange = useCallback((value: string) => {
    setQuery(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      if (value.trim().length >= 3) {
        setSubmittedQuery(value.trim());
      }
    }, 400);
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    if (onSearch) {
      onSearch(query, data?.rooms);
    } else {
      router.push(`/rooms?ai_query=${encodeURIComponent(query)}`);
    }
  };

  const handleClear = () => {
    setQuery('');
    setSubmittedQuery('');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`relative w-full max-w-4xl mx-auto group ${className}`}
    >
      {/* Glowing background effect */}
      {variant === 'default' && (
        <div className="absolute -inset-1 bg-gradient-to-r from-[#FF5A1F] via-orange-400 to-rose-400 rounded-3xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200" />
      )}

      <div className="relative flex items-center bg-white rounded-3xl shadow-xl overflow-hidden p-2 border border-gray-100/50">
        {/* AI Icon */}
        {variant === 'default' && (
          <div className="flex items-center justify-center pl-4 pr-3">
            <div className="w-10 h-10 rounded-full bg-[#FF5A1F]/10 flex items-center justify-center">
              {isFetching ? (
                <Loader2 className="w-5 h-5 text-[#FF5A1F] animate-spin" />
              ) : (
                <Sparkles className="w-5 h-5 text-[#FF5A1F] animate-pulse" />
              )}
            </div>
          </div>
        )}

        {/* Input */}
        <input
          type="text"
          value={query}
          onChange={(e) => handleChange(e.target.value)}
          placeholder="Search stays with AI ('quiet studio near CBD under 3000 KES')"
          className="flex-1 bg-transparent border-none outline-none text-gray-800 text-lg sm:text-xl placeholder:text-gray-400 font-medium px-2 py-4"
          aria-label="AI-powered property search"
        />

        {/* Clear button */}
        {query && (
          <button
            type="button"
            onClick={handleClear}
            className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Clear search"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {/* Submit button */}
        {variant === 'default' && (
          <button
            type="submit"
            disabled={!query.trim()}
            className="flex items-center justify-center w-14 h-14 bg-[#FF5A1F] text-white rounded-2xl 
                       hover:bg-[#E04A0F] hover:scale-105 active:scale-95 transition-all 
                       shadow-[0_10px_20px_rgba(255,90,31,0.3)] disabled:opacity-50 
                       disabled:hover:scale-100 mr-1"
            aria-label="Search"
          >
            <ArrowRight className="w-6 h-6" />
          </button>
        )}
      </div>

      {/* Result count hint */}
      {variant === 'default' && data?.rooms && data.rooms.length > 0 && query.length >= 3 && (
        <div className="absolute top-full left-0 right-0 mt-2 text-center">
          <p className="text-sm font-medium text-[#FF5A1F] flex items-center justify-center gap-1">
            <Sparkles className="w-3 h-3" />
            {data.rooms.length} places found — press Enter to view all
          </p>
        </div>
      )}

      {variant === 'default' && !data && (
        <div className="absolute top-full left-0 right-0 mt-4 text-center">
          <p className="text-sm font-medium text-gray-400 flex items-center justify-center gap-2">
            Powered by <Sparkles className="w-4 h-4 text-[#FF5A1F]" /> Smart Stay Intelligence
          </p>
        </div>
      )}
    </form>
  );
}
