'use client';

import { useState } from 'react';
import { List, Map } from 'lucide-react';

interface ViewToggleProps {
  view: 'list' | 'map';
  onViewChange: (view: 'list' | 'map') => void;
}

export default function ViewToggle({ view, onViewChange }: ViewToggleProps) {
  return (
    <div className="flex bg-black/20 p-1.5 rounded-2xl border border-white/5">
      <button
        onClick={() => onViewChange('list')}
        className={`px-5 py-2 rounded-xl text-[10px] font-bold uppercase transition-all flex items-center gap-2 ${
          view === 'list'
            ? 'bg-bnb-accent text-bnb-cream shadow-lg'
            : 'text-bnb-silver/40 hover:text-bnb-silver/60 hover:bg-white/5'
        }`}
      >
        <List className="w-3 h-3" />
        List
      </button>
      <button
        onClick={() => onViewChange('map')}
        className={`px-5 py-2 rounded-xl text-[10px] font-bold uppercase transition-all flex items-center gap-2 ${
          view === 'map'
            ? 'bg-bnb-accent text-bnb-cream shadow-lg'
            : 'text-bnb-silver/40 hover:text-bnb-silver/60 hover:bg-white/5'
        }`}
      >
        <Map className="w-3 h-3" />
        Map
      </button>
    </div>
  );
}
