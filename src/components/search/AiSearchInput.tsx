import { useState, FormEvent } from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface AiSearchInputProps {
  onSearch?: (query: string) => void;
  className?: string;
  initialQuery?: string;
}

export function AiSearchInput({ onSearch, className = '', initialQuery = '' }: AiSearchInputProps) {
  const [query, setQuery] = useState(initialQuery);
  const router = useRouter();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    if (onSearch) {
      onSearch(query);
    } else {
      router.push(`/search?query=${encodeURIComponent(query)}`);
    }
  };

  return (
    <form 
      onSubmit={handleSubmit} 
      className={`relative w-full max-w-4xl mx-auto group ${className}`}
    >
      {/* Glowing background effect */}
      <div className="absolute -inset-1 bg-gradient-to-r from-bnb-accent via-orange-400 to-rose-400 rounded-3xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
      
      <div className="relative flex items-center bg-white rounded-3xl shadow-xl overflow-hidden p-2 border border-gray-100/50">
        <div className="flex items-center justify-center pl-4 pr-3">
          <div className="w-10 h-10 rounded-full bg-bnb-accent/10 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-bnb-accent animate-pulse" />
          </div>
        </div>
        
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Describe your ideal stay (e.g., 'quiet studio in Paris under $300')"
          className="flex-1 bg-transparent border-none outline-none text-gray-800 text-lg sm:text-xl placeholder:text-gray-400 font-medium px-2 py-4"
        />
        
        <button
          type="submit"
          disabled={!query.trim()}
          className="flex items-center justify-center w-14 h-14 bg-bnb-accent text-white rounded-2xl hover:scale-105 active:scale-95 transition-all shadow-[0_10px_20px_rgba(255,90,31,0.3)] disabled:opacity-50 disabled:hover:scale-100 mr-1"
        >
          <ArrowRight className="w-6 h-6" />
        </button>
      </div>
      
      <div className="absolute top-full left-0 right-0 mt-4 text-center">
        <p className="text-sm font-medium text-gray-400 flex items-center justify-center gap-2">
          Powered by <Sparkles className="w-4 h-4 text-bnb-accent" /> Smart Stay Intelligence
        </p>
      </div>
    </form>
  );
}
