'use client';

import React, { useState } from 'react';
import { Leaf, Droplet, Zap, Recycle, Heart, MapPin, Bike, Train, Sprout, CheckCircle, Filter } from 'lucide-react';

interface SustainabilityTag {
  id: string;
  name: string;
  displayName: string;
  description: string;
  icon: string;
  category: 'energy' | 'water' | 'waste' | 'materials' | 'community';
  verified?: boolean;
}

interface SustainabilityTagsProps {
  tags: SustainabilityTag[];
  compact?: boolean;
  filterable?: boolean;
  selectedTags?: string[];
  onTagSelect?: (tagId: string) => void;
  className?: string;
}

const SustainabilityTags: React.FC<SustainabilityTagsProps> = ({
  tags,
  compact = false,
  filterable = false,
  selectedTags = [],
  onTagSelect,
  className = ''
}) => {
  const [filter, setFilter] = useState<string | null>(null);

  const getIconComponent = (iconName: string) => {
    const iconMap: Record<string, React.ReactNode> = {
      'sun': <Zap className="w-4 h-4" />,
      'droplet': <Droplet className="w-4 h-4" />,
      'leaf': <Leaf className="w-4 h-4" />,
      'recycle': <Recycle className="w-4 h-4" />,
      'heart': <Heart className="w-4 h-4" />,
      'map-pin': <MapPin className="w-4 h-4" />,
      'bike': <Bike className="w-4 h-4" />,
      'train': <Train className="w-4 h-4" />,
      'sprout': <Sprout className="w-4 h-4" />
    };
    return iconMap[iconName] || <Leaf className="w-4 h-4" />;
  };

  const getCategoryColor = (category: string): string => {
    const colorMap: Record<string, string> = {
      energy: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      water: 'bg-blue-100 text-blue-800 border-blue-200',
      waste: 'bg-green-100 text-green-800 border-green-200',
      materials: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      community: 'bg-purple-100 text-purple-800 border-purple-200'
    };
    return colorMap[category] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const filteredTags = filter
    ? tags.filter(tag => tag.category === filter)
    : tags;

  const categories = Array.from(new Set(tags.map(tag => tag.category)));

  const handleTagClick = (tagId: string) => {
    if (filterable && onTagSelect) {
      onTagSelect(tagId);
    }
  };

  const handleFilterClick = (category: string | null) => {
    setFilter(filter === category ? null : category);
  };

  if (compact) {
    return (
      <div className={`flex flex-wrap gap-2 ${className}`}>
        {tags.map((tag) => (
          <div
            key={tag.id}
            className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium border ${getCategoryColor(tag.category)}`}
            title={tag.description}
          >
            {getIconComponent(tag.icon)}
            <span>{tag.displayName}</span>
            {tag.verified && <CheckCircle className="w-3 h-3" />}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={`bg-bnb-dark rounded-lg border border-white/5 p-6 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <Leaf className="w-5 h-5 text-green-400" />
          <h3 className="text-lg font-semibold text-bnb-cream">Sustainability Features</h3>
        </div>
        {filterable && (
          <div className="flex items-center space-x-2 text-sm text-bnb-silver/40">
            <Filter className="w-4 h-4" />
            <span>Filter by category</span>
          </div>
        )}
      </div>

      {filterable && categories.length > 1 && (
        <div className="flex flex-wrap gap-2 mb-4">
          <button
            onClick={() => handleFilterClick(null)}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
              filter === null
                ? 'bg-gray-800 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All ({tags.length})
          </button>
          {categories.map((category) => {
            const categoryCount = tags.filter(tag => tag.category === category).length;
            return (
              <button
                key={category}
                onClick={() => handleFilterClick(category)}
                className={`px-3 py-1 rounded-full text-xs font-medium capitalize transition-colors ${getCategoryColor(category)} ${
                  filter === category ? 'ring-2 ring-offset-2 ring-gray-400' : ''
                }`}
              >
                {category} ({categoryCount})
              </button>
            );
          })}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filteredTags.map((tag) => (
            <div
              key={tag.id}
              className={`flex items-start space-x-3 p-3 rounded-lg border transition-all ${
                filterable && selectedTags.includes(tag.id)
                  ? 'border-blue-500 bg-blue-900/40'
                  : 'border-white/5 hover:border-white/10'
              } ${filterable ? 'cursor-pointer' : ''}`}
              onClick={() => handleTagClick(tag.id)}
            >
            <div className={`p-2 rounded-full ${getCategoryColor(tag.category)}`}>
              {getIconComponent(tag.icon)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2">
                  <h4 className="text-sm font-medium text-bnb-cream truncate">
                  {tag.displayName}
                </h4>
                {tag.verified && (
                  <CheckCircle className="w-4 h-4 text-blue-600 flex-shrink-0" />
                )}
              </div>
                <p className="text-xs text-bnb-silver/40 mt-1 line-clamp-2">
                {tag.description}
              </p>
            </div>
          </div>
        ))}
      </div>

      {filteredTags.length === 0 && (
        <div className="text-center py-8">
          <Leaf className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No sustainability features found</p>
          {filter && (
            <button
              onClick={() => setFilter(null)}
              className="mt-2 text-sm text-blue-600 hover:text-blue-700"
            >
              Clear filter
            </button>
          )}
        </div>
      )}

      <div className="mt-4 pt-4 border-t border-gray-200">
        <div className="flex items-start space-x-2 text-xs text-gray-500">
          <Leaf className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <p>
            Sustainability features are verified by property owners and may be subject to
            third-party certification. Look for the verified checkmark for confirmed features.
          </p>
        </div>
      </div>
    </div>
  );
};

export default SustainabilityTags;
