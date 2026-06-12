'use client';

import { useState } from 'react';
import { BookOpen, Video, FileText, MessageCircle, TrendingUp, Shield, Settings, Award } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface Resource {
  id: string;
  title: string;
  description: string;
  category: 'getting-started' | 'best-practices' | 'security' | 'marketing' | 'legal';
  type: 'guide' | 'video' | 'article';
  icon: any;
  duration?: string;
  url?: string;
}

const resources: Resource[] = [
  {
    id: '1',
    title: 'Getting Started as a Host',
    description: 'A complete guide to setting up your first listing and welcoming guests',
    category: 'getting-started',
    type: 'guide',
    icon: BookOpen,
    duration: '15 min read'
  },
  {
    id: '2',
    title: 'Setting Competitive Pricing',
    description: 'Learn how to price your property to maximize occupancy and revenue',
    category: 'best-practices',
    type: 'video',
    icon: TrendingUp,
    duration: '8 min'
  },
  {
    id: '3',
    title: 'Security & Safety Best Practices',
    description: 'Keep your property and guests safe with these essential security tips',
    category: 'security',
    type: 'guide',
    icon: Shield,
    duration: '12 min read'
  },
  {
    id: '4',
    title: 'Photography Tips for Listings',
    description: 'Get professional-looking photos that attract more bookings',
    category: 'marketing',
    type: 'article',
    icon: Award,
    duration: '10 min read'
  },
  {
    id: '5',
    title: 'Understanding House Rules',
    description: 'Set clear expectations with guests by creating effective house rules',
    category: 'best-practices',
    type: 'guide',
    icon: FileText,
    duration: '6 min read'
  },
  {
    id: '6',
    title: 'Tax & Legal Requirements',
    description: 'Navigate the legal aspects of hosting in your jurisdiction',
    category: 'legal',
    type: 'article',
    icon: Shield,
    duration: '20 min read'
  },
  {
    id: '7',
    title: 'Responding to Inquiries',
    description: 'Best practices for prompt and professional guest communication',
    category: 'best-practices',
    type: 'video',
    icon: MessageCircle,
    duration: '5 min'
  },
  {
    id: '8',
    title: 'Property Maintenance',
    description: 'Keep your property in top condition and prevent damage',
    category: 'best-practices',
    type: 'guide',
    icon: Settings,
    duration: '18 min read'
  }
];

const categoryConfig = {
  'getting-started': { label: 'Getting Started', color: 'from-blue-500 to-blue-600' },
  'best-practices': { label: 'Best Practices', color: 'from-green-500 to-green-600' },
  'security': { label: 'Security', color: 'from-red-500 to-red-600' },
  'marketing': { label: 'Marketing', color: 'from-purple-500 to-purple-600' },
  'legal': { label: 'Legal & Tax', color: 'from-orange-500 to-orange-600' }
};

export default function HostResourcesPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredResources = resources.filter((resource) => {
    if (selectedCategory !== 'all' && resource.category !== selectedCategory) return false;
    if (searchTerm && !resource.title.toLowerCase().includes(searchTerm.toLowerCase()) &&
        !resource.description.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-8 mt-20">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-4xl font-bold text-bnb-cream">Hosting Resources</h1>
        <p className="text-bnb-silver">Learn tips, best practices, and strategies to succeed as a host</p>
      </div>

      {/* Search */}
      <div className="relative">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search resources..."
          className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-bnb-cream placeholder:text-bnb-silver/40 outline-none focus:border-bnb-accent/50"
        />
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2 pb-4 border-b border-white/10">
        <button
          onClick={() => setSelectedCategory('all')}
          className={`px-4 py-2 rounded-xl font-semibold transition-all ${
            selectedCategory === 'all'
              ? 'bg-bnb-accent text-bnb-dark'
              : 'glass-panel text-bnb-silver hover:text-bnb-cream'
          }`}
        >
          All Topics
        </button>
        {Object.entries(categoryConfig).map(([key, config]) => (
          <button
            key={key}
            onClick={() => setSelectedCategory(key)}
            className={`px-4 py-2 rounded-xl font-semibold transition-all ${
              selectedCategory === key
                ? 'bg-bnb-accent text-bnb-dark'
                : 'glass-panel text-bnb-silver hover:text-bnb-cream'
            }`}
          >
            {config.label}
          </button>
        ))}
      </div>

      {/* Resources Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredResources.length === 0 ? (
          <div className="col-span-full text-center py-12">
            <BookOpen size={48} className="mx-auto text-bnb-silver/40 mb-4" />
            <p className="text-bnb-silver">No resources found. Try a different search or category.</p>
          </div>
        ) : (
          filteredResources.map((resource) => {
            const Icon = resource.icon;
            const categoryInfo = categoryConfig[resource.category];
            return (
              <div
                key={resource.id}
                className="group glass-panel rounded-2xl p-6 border border-white/10 hover:border-bnb-accent/30 transition-all hover:scale-105 cursor-pointer"
              >
                {/* Icon */}
                <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${categoryInfo.color} flex items-center justify-center mb-4`}>
                  <Icon size={24} className="text-white" />
                </div>

                {/* Category Badge */}
                <span className="inline-block px-2 py-1 rounded-lg bg-white/5 border border-white/10 text-xs font-semibold text-bnb-silver/70 mb-3">
                  {categoryInfo.label}
                </span>

                {/* Title */}
                <h3 className="text-lg font-bold text-bnb-cream group-hover:text-bnb-accent transition-colors mb-2">
                  {resource.title}
                </h3>

                {/* Description */}
                <p className="text-sm text-bnb-silver/70 mb-4 line-clamp-2">
                  {resource.description}
                </p>

                {/* Footer */}
                <div className="flex items-center justify-between pt-4 border-t border-white/10">
                  <span className="text-xs text-bnb-silver/50 flex items-center gap-1">
                    {resource.type === 'video' && <Video size={14} />}
                    {resource.type === 'guide' && <BookOpen size={14} />}
                    {resource.type === 'article' && <FileText size={14} />}
                    {resource.type.charAt(0).toUpperCase() + resource.type.slice(1)}
                  </span>
                  <span className="text-xs text-bnb-accent font-semibold">{resource.duration}</span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Call to Action */}
      <div className="glass-panel rounded-3xl p-8 border border-bnb-accent/20 bg-bnb-accent/[0.02] text-center">
        <h2 className="text-2xl font-bold text-bnb-cream mb-3">Need Personalized Help?</h2>
        <p className="text-bnb-silver/80 mb-6">
          Our support team is here to help you succeed as a host
        </p>
        <div className="flex gap-3 justify-center flex-wrap">
          <Button className="btn-primary gap-2">
            <MessageCircle size={16} />
            Contact Support
          </Button>
          <Button className="glass-panel border border-white/20 text-bnb-cream hover:bg-white/10">
            View FAQ
          </Button>
        </div>
      </div>
    </div>
  );
}
