"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  Eye, 
  Calendar,
  MapPin,
  Home,
  Star,
  TrendingUp,
  Camera,
  BedDouble,
  Bath,
  Users,
  Wifi,
  Car,
  Waves,
  Dumbbell,
  Coffee,
  Tv,
  Wind,
  Lock,
  Shield,
  ChevronDown,
  MoreVertical,
  Copy,
  Archive,
  RefreshCw
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { designTokens } from '@/tokens/design-tokens';

interface Listing {
  id: string;
  title: string;
  type: 'entire_home' | 'private_room' | 'shared_room' | 'boutique_hotel';
  status: 'active' | 'inactive' | 'draft' | 'pending_review';
  location: {
    city: string;
    country: string;
    coordinates?: { lat: number; lng: number };
  };
  pricing: {
    nightly: number;
    cleaning?: number;
    extraGuest?: number;
    weeklyDiscount?: number;
    monthlyDiscount?: number;
  };
  capacity: {
    guests: number;
    bedrooms: number;
    beds: number;
    bathrooms: number;
  };
  amenities: string[];
  images: string[];
  stats: {
    views: number;
    bookings: number;
    revenue: number;
    rating: number;
    reviews: number;
  };
  createdAt: string;
  updatedAt: string;
}

const mockListings: Listing[] = [
  {
    id: '1',
    title: 'Luxury Beachfront Villa with Private Pool',
    type: 'entire_home',
    status: 'active',
    location: { city: 'Malibu', country: 'California, USA' },
    pricing: {
      nightly: 450,
      cleaning: 150,
      extraGuest: 50,
      weeklyDiscount: 10,
      monthlyDiscount: 20
    },
    capacity: {
      guests: 8,
      bedrooms: 4,
      beds: 6,
      bathrooms: 3
    },
    amenities: ['wifi', 'pool', 'parking', 'kitchen', 'gym', 'air_conditioning'],
    images: ['/api/placeholder/400/300'],
    stats: {
      views: 1250,
      bookings: 23,
      revenue: 12450,
      rating: 4.8,
      reviews: 18
    },
    createdAt: '2024-01-15',
    updatedAt: '2024-02-20'
  },
  {
    id: '2',
    title: 'Cozy Downtown Apartment',
    type: 'private_room',
    status: 'active',
    location: { city: 'New York', country: 'New York, USA' },
    pricing: {
      nightly: 120,
      cleaning: 50,
      weeklyDiscount: 5
    },
    capacity: {
      guests: 2,
      bedrooms: 1,
      beds: 1,
      bathrooms: 1
    },
    amenities: ['wifi', 'kitchen', 'air_conditioning', 'workspace'],
    images: ['/api/placeholder/400/300'],
    stats: {
      views: 890,
      bookings: 45,
      revenue: 5400,
      rating: 4.6,
      reviews: 32
    },
    createdAt: '2024-02-01',
    updatedAt: '2024-02-18'
  }
];

const amenityIcons: Record<string, React.ReactNode> = {
  wifi: <Wifi className="w-4 h-4" />,
  parking: <Car className="w-4 h-4" />,
  pool: <Waves className="w-4 h-4" />,
  gym: <Dumbbell className="w-4 h-4" />,
  kitchen: <Coffee className="w-4 h-4" />,
  tv: <Tv className="w-4 h-4" />,
  air_conditioning: <Wind className="w-4 h-4" />
};

const listingTypes = {
  entire_home: { label: 'Entire Home', icon: <Home className="w-4 h-4" /> },
  private_room: { label: 'Private Room', icon: <Lock className="w-4 h-4" /> },
  shared_room: { label: 'Shared Room', icon: <Users className="w-4 h-4" /> },
  boutique_hotel: { label: 'Boutique Hotel', icon: <Shield className="w-4 h-4" /> }
};

const statusColors = {
  active: 'success',
  inactive: 'warning',
  draft: 'info',
  pending_review: 'error'
} as const;

export default function HostListingsPage() {
  const [listings, setListings] = useState<Listing[]>(mockListings);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [sortBy, setSortBy] = useState<'created' | 'updated' | 'revenue' | 'bookings'>('updated');

  const filteredListings = listings.filter(listing => {
    const matchesSearch = listing.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         listing.location.city.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = selectedStatus === 'all' || listing.status === selectedStatus;
    const matchesType = selectedType === 'all' || listing.type === selectedType;
    
    return matchesSearch && matchesStatus && matchesType;
  }).sort((a, b) => {
    switch (sortBy) {
      case 'revenue':
        return b.stats.revenue - a.stats.revenue;
      case 'bookings':
        return b.stats.bookings - a.stats.bookings;
      case 'created':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      case 'updated':
      default:
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    }
  });

  const handleDeleteListing = (listing: Listing) => {
    setSelectedListing(listing);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    if (selectedListing) {
      setListings(prev => prev.filter(l => l.id !== selectedListing.id));
      setShowDeleteModal(false);
      setSelectedListing(null);
    }
  };

  const duplicateListing = (listing: Listing) => {
    const duplicated: Listing = {
      ...listing,
      id: crypto.randomUUID(),
      title: `${listing.title} (Copy)`,
      status: 'draft',
      stats: {
        views: 0,
        bookings: 0,
        revenue: 0,
        rating: 0,
        reviews: 0
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setListings(prev => [duplicated, ...prev]);
  };

  const totalRevenue = listings.reduce((sum, listing) => sum + listing.stats.revenue, 0);
  const totalBookings = listings.reduce((sum, listing) => sum + listing.stats.bookings, 0);
  const averageRating = listings.length > 0 
    ? listings.reduce((sum, listing) => sum + listing.stats.rating, 0) / listings.length 
    : 0;

  return (
    <div className="min-h-screen bg-bnb-dark text-bnb-cream p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div>
              <h1 className="text-3xl font-bold text-bnb-cream mb-2">My Listings</h1>
              <p className="text-bnb-silver">Manage your properties and track performance</p>
            </div>
            <Button
              variant="primary"
              size="lg"
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Create New Listing
            </Button>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
            <Card variant="glass" className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-bnb-silver">Total Listings</p>
                  <p className="text-2xl font-bold text-bnb-cream">{listings.length}</p>
                </div>
                <Home className="w-8 h-8 text-bnb-accent" />
              </div>
            </Card>
            <Card variant="glass" className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-bnb-silver">Total Bookings</p>
                  <p className="text-2xl font-bold text-bnb-cream">{totalBookings}</p>
                </div>
                <Calendar className="w-8 h-8 text-bnb-accent" />
              </div>
            </Card>
            <Card variant="glass" className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-bnb-silver">Total Revenue</p>
                  <p className="text-2xl font-bold text-bnb-cream">${totalRevenue.toLocaleString()}</p>
                </div>
                <TrendingUp className="w-8 h-8 text-bnb-accent" />
              </div>
            </Card>
            <Card variant="glass" className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-bnb-silver">Avg Rating</p>
                  <p className="text-2xl font-bold text-bnb-cream">{averageRating.toFixed(1)}</p>
                </div>
                <Star className="w-8 h-8 text-bnb-accent" />
              </div>
            </Card>
          </div>
        </motion.div>

        {/* Filters and Search */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <Card variant="glass" className="p-6">
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex-1">
                <Input
                  placeholder="Search listings..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  leftIcon={Search}
                  className="w-full"
                />
              </div>
              <div className="flex gap-2">
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="px-4 py-2 rounded-lg bg-bnb-glass border border-bnb-silver/20 text-bnb-cream focus:outline-none focus:ring-2 focus:ring-bnb-accent"
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="draft">Draft</option>
                  <option value="pending_review">Pending Review</option>
                </select>
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="px-4 py-2 rounded-lg bg-bnb-glass border border-bnb-silver/20 text-bnb-cream focus:outline-none focus:ring-2 focus:ring-bnb-accent"
                >
                  <option value="all">All Types</option>
                  <option value="entire_home">Entire Home</option>
                  <option value="private_room">Private Room</option>
                  <option value="shared_room">Shared Room</option>
                  <option value="boutique_hotel">Boutique Hotel</option>
                </select>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="px-4 py-2 rounded-lg bg-bnb-glass border border-bnb-silver/20 text-bnb-cream focus:outline-none focus:ring-2 focus:ring-bnb-accent"
                >
                  <option value="updated">Last Updated</option>
                  <option value="created">Date Created</option>
                  <option value="revenue">Revenue</option>
                  <option value="bookings">Bookings</option>
                </select>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Listings Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          <AnimatePresence>
            {filteredListings.map((listing, index) => (
              <motion.div
                key={listing.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: index * 0.05 }}
                layout
              >
                <Card variant="glass" className="overflow-hidden hover:shadow-xl transition-all duration-300">
                  {/* Image */}
                  <div className="relative h-48 bg-bnb-glass">
                    <Image
                      src={listing.images[0] || '/api/placeholder/400/300'}
                      alt={listing.title}
                      width={400}
                      height={300}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2 left-2">
                      <Badge variant={statusColors[listing.status]} size="sm">
                        {listing.status.replace('_', ' ')}
                      </Badge>
                    </div>
                    <div className="absolute top-2 right-2">
                      <div className="flex gap-1">
                        <button
                          onClick={() => duplicateListing(listing)}
                          className="p-2 bg-bnb-glass/80 backdrop-blur-sm rounded-lg hover:bg-bnb-glass transition-colors"
                          title="Duplicate listing"
                        >
                          <Copy className="w-4 h-4 text-bnb-cream" />
                        </button>
                        <div className="relative">
                          <button className="p-2 bg-bnb-glass/80 backdrop-blur-sm rounded-lg hover:bg-bnb-glass transition-colors">
                            <MoreVertical className="w-4 h-4 text-bnb-cream" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h3 className="font-semibold text-bnb-cream mb-1 line-clamp-2">
                          {listing.title}
                        </h3>
                        <div className="flex items-center gap-2 text-sm text-bnb-silver mb-2">
                          <MapPin className="w-4 h-4" />
                          <span>{listing.location.city}, {listing.location.country}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 mb-3">
                      {listingTypes[listing.type].icon}
                      <span className="text-sm text-bnb-silver">
                        {listingTypes[listing.type].label}
                      </span>
                      <span className="text-bnb-silver">•</span>
                      <div className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        <span className="text-sm text-bnb-silver">{listing.capacity.guests} guests</span>
                      </div>
                    </div>

                    {/* Amenities */}
                    <div className="flex flex-wrap gap-1 mb-3">
                      {listing.amenities.slice(0, 4).map((amenity) => (
                        <div key={amenity} className="p-1 bg-bnb-glass rounded">
                          {amenityIcons[amenity]}
                        </div>
                      ))}
                      {listing.amenities.length > 4 && (
                        <span className="text-xs text-bnb-silver px-2 py-1">
                          +{listing.amenities.length - 4} more
                        </span>
                      )}
                    </div>

                    {/* Stats */}
                    <div className="flex items-center justify-between mb-3 text-sm">
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-yellow-500 fill-current" />
                        <span className="text-bnb-cream">{listing.stats.rating}</span>
                        <span className="text-bnb-silver">({listing.stats.reviews})</span>
                      </div>
                      <div className="text-bnb-cream font-semibold">
                        ${listing.pricing.nightly}<span className="text-bnb-silver font-normal">/night</span>
                      </div>
                    </div>

                    {/* Performance Stats */}
                    <div className="grid grid-cols-3 gap-2 text-xs text-center mb-4">
                      <div className="bg-bnb-glass rounded p-2">
                        <p className="text-bnb-silver">Views</p>
                        <p className="text-bnb-cream font-semibold">{listing.stats.views}</p>
                      </div>
                      <div className="bg-bnb-glass rounded p-2">
                        <p className="text-bnb-silver">Bookings</p>
                        <p className="text-bnb-cream font-semibold">{listing.stats.bookings}</p>
                      </div>
                      <div className="bg-bnb-glass rounded p-2">
                        <p className="text-bnb-silver">Revenue</p>
                        <p className="text-bnb-cream font-semibold">${listing.stats.revenue}</p>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => window.open(`/host/listings/${listing.id}`, '_blank')}
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        View
                      </Button>
                      <Button
                        variant="primary"
                        size="sm"
                        className="flex-1"
                        onClick={() => window.open(`/host/listings/${listing.id}/edit`, '_blank')}
                      >
                        <Edit className="w-4 h-4 mr-1" />
                        Edit
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => handleDeleteListing(listing)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {filteredListings.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <Home className="w-16 h-16 text-bnb-silver mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-bnb-cream mb-2">No listings found</h3>
            <p className="text-bnb-silver mb-4">
              {searchTerm || selectedStatus !== 'all' || selectedType !== 'all'
                ? 'Try adjusting your filters or search terms'
                : 'Get started by creating your first listing'}
            </p>
            {!searchTerm && selectedStatus === 'all' && selectedType === 'all' && (
              <Button
                variant="primary"
                onClick={() => setShowCreateModal(true)}
                className="flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Create Your First Listing
              </Button>
            )}
          </motion.div>
        )}

        {/* Delete Confirmation Modal */}
        <Modal
          isOpen={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          title="Delete Listing"
          size="md"
        >
          <div className="p-6">
            <p className="text-bnb-cream mb-4">
              Are you sure you want to delete &quot;{selectedListing?.title}&quot;? This action cannot be undone.
            </p>
            <div className="flex gap-3 justify-end">
              <Button
                variant="outline"
                onClick={() => setShowDeleteModal(false)}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={confirmDelete}
              >
                Delete Listing
              </Button>
            </div>
          </div>
        </Modal>

        {/* Create Listing Modal */}
        <Modal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          title="Create New Listing"
          size="lg"
        >
          <div className="p-6">
            <p className="text-bnb-silver mb-6">
              Start by telling us about your property. We&apos;ll guide you through each step.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Button
                variant="outline"
                className="h-24 flex-col gap-2"
                onClick={() => window.open('/host/listings/create?type=entire_home', '_blank')}
              >
                <Home className="w-8 h-8" />
                <span>Entire Home</span>
              </Button>
              <Button
                variant="outline"
                className="h-24 flex-col gap-2"
                onClick={() => window.open('/host/listings/create?type=private_room', '_blank')}
              >
                <Lock className="w-8 h-8" />
                <span>Private Room</span>
              </Button>
              <Button
                variant="outline"
                className="h-24 flex-col gap-2"
                onClick={() => window.open('/host/listings/create?type=shared_room', '_blank')}
              >
                <Users className="w-8 h-8" />
                <span>Shared Room</span>
              </Button>
              <Button
                variant="outline"
                className="h-24 flex-col gap-2"
                onClick={() => window.open('/host/listings/create?type=boutique_hotel', '_blank')}
              >
                <Shield className="w-8 h-8" />
                <span>Boutique Hotel</span>
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </div>
  );
}
