'use client';

import React, { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  Filter,
  Edit3,
  Trash2,
  Eye,
  Building2,
  MapPin,
  Star,
  DollarSign,
  Calendar,
  TrendingUp,
  BedDouble,
  Bath,
  Users
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useAuth } from '@/hooks/useUnifiedAuth';
import { useRouter } from 'next/navigation';
import { Room } from '@/types';
import Image from 'next/image';
import { clsx } from 'clsx';

export default function AssetsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [assets, setAssets] = useState<Room[]>([
    // Mock data for now - replace with actual API call
    {
      id: 1,
      name: 'Luxury Beach Villa',
      price_per_night: 350,
      currency: 'USD',
      capacity: 8,
      is_active: true,
      address: 'Malibu, California',
      avgRating: 4.8,
      bedrooms: 4,
      beds: 4,
      baths: 3,
      images: ['https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=400&h=300&fit=crop'],
      description: 'Stunning beachfront property with panoramic ocean views'
    },
    {
      id: 2,
      name: 'Downtown Loft',
      price_per_night: 180,
      currency: 'USD',
      capacity: 4,
      is_active: true,
      address: 'New York City',
      avgRating: 4.6,
      bedrooms: 2,
      beds: 2,
      baths: 1,
      images: ['https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400&h=300&fit=crop'],
      description: 'Modern loft in the heart of the city'
    }
  ]);

  const filteredAssets = useMemo(() => {
    return assets.filter(asset => 
      asset.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      asset.address?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [assets, searchTerm]);

  const handleAddAsset = () => {
    // Navigate to add asset page (to be created)
    router.push('/admin/assets/add');
  };

  const handleEditAsset = (id: number) => {
    router.push(`/admin/assets/edit/${id}`);
  };

  const handleViewAsset = (id: number) => {
    router.push(`/rooms/${id}`);
  };

  const handleDeleteAsset = (id: number) => {
    if (confirm('Are you sure you want to delete this asset?')) {
      setAssets(prev => prev.filter(asset => asset.id !== id));
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-bnb-cream tracking-tight">My Assets</h1>
          <p className="text-sm font-medium text-bnb-silver/40 mt-1">Manage your properties and experiences</p>
        </div>
        <Button onClick={handleAddAsset} className="btn-primary h-12 gap-2 px-8">
          <Plus className="w-4 h-4" /> Add New Asset
        </Button>
      </div>

      {/* Search and Filters */}
      <div className="glass-panel p-6 rounded-2xl border-white/5">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1">
            <Input
              placeholder="Search assets by name or location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full"
              leftIcon={Search}
            />
          </div>
          <Button
            variant="ghost"
            onClick={() => setShowFilters(!showFilters)}
            className={clsx(
              "h-12 px-6 border transition-all",
              showFilters ? "border-bnb-accent text-bnb-accent" : "border-white/10 text-bnb-silver"
            )}
          >
            <Filter className="w-4 h-4 mr-2" /> Filters
          </Button>
        </div>

        {showFilters && (
          <div className="mt-6 pt-6 border-t border-white/5 grid grid-cols-1 md:grid-cols-4 gap-4">
            <select className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-bnb-cream outline-none">
              <option value="">All Types</option>
              <option value="villa">Villa</option>
              <option value="apartment">Apartment</option>
              <option value="house">House</option>
            </select>
            <select className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-bnb-cream outline-none">
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            <select className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-bnb-cream outline-none">
              <option value="">Price Range</option>
              <option value="0-100">$0 - $100</option>
              <option value="100-300">$100 - $300</option>
              <option value="300+">$300+</option>
            </select>
            <Button variant="ghost" className="h-10 border border-white/10">Apply Filters</Button>
          </div>
        )}
      </div>

      {/* Assets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredAssets.map((asset) => (
          <Card key={asset.id} variant="elevated" className="group hover:shadow-xl transition-all duration-300">
            <div className="relative">
              <div className="aspect-[16/9] rounded-t-2xl overflow-hidden">
                <Image
                  src={asset.images?.[0] || '/placeholder.jpg'}
                  alt={asset.name}
                  width={400}
                  height={300}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="absolute top-4 right-4 flex gap-2">
                <Badge variant={asset.is_active ? 'success' : 'secondary'}>
                  {asset.is_active ? 'Active' : 'Inactive'}
                </Badge>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <h3 className="text-lg font-bold text-bnb-cream group-hover:text-bnb-accent transition-colors">
                  {asset.name}
                </h3>
                <div className="flex items-center gap-2 mt-1 text-sm text-bnb-silver/60">
                  <MapPin className="w-4 h-4" />
                  {asset.address}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-bnb-accent fill-bnb-accent" />
                  <span className="text-sm font-bold text-bnb-cream">{asset.avgRating || 'N/A'}</span>
                </div>
                <div className="text-lg font-black text-bnb-accent">
                  ${asset.price_per_night}
                  <span className="text-xs font-normal text-bnb-silver/60">/night</span>
                </div>
              </div>

              <div className="flex items-center gap-4 text-sm text-bnb-silver/60">
                <div className="flex items-center gap-1">
                  <BedDouble className="w-4 h-4" />
                  {asset.bedrooms} beds
                </div>
                <div className="flex items-center gap-1">
                  <Bath className="w-4 h-4" />
                  {asset.baths} baths
                </div>
                <div className="flex items-center gap-1">
                  <Users className="w-4 h-4" />
                  {asset.capacity} guests
                </div>
              </div>

              <div className="flex gap-2 pt-4 border-t border-white/5">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleViewAsset(asset.id)}
                  className="flex-1 h-10 border border-white/10"
                >
                  <Eye className="w-4 h-4 mr-1" /> View
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleEditAsset(asset.id)}
                  className="flex-1 h-10 border border-white/10"
                >
                  <Edit3 className="w-4 h-4 mr-1" /> Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDeleteAsset(asset.id)}
                  className="h-10 border border-red-500/20 text-red-400 hover:bg-red-500/10"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {filteredAssets.length === 0 && (
        <div className="text-center py-20">
          <Building2 className="w-16 h-16 text-bnb-silver/20 mx-auto mb-6" />
          <h3 className="text-xl font-bold text-bnb-cream mb-2">No assets found</h3>
          <p className="text-bnb-silver/60 mb-8">
            {searchTerm ? 'Try adjusting your search terms' : 'Get started by adding your first asset'}
          </p>
          {!searchTerm && (
            <Button onClick={handleAddAsset} className="btn-primary h-12 gap-2 px-8">
              <Plus className="w-4 h-4" /> Add Your First Asset
            </Button>
          )}
        </div>
      )}

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card variant="glass" className="p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-bnb-accent/10 flex items-center justify-center">
              <Building2 className="w-6 h-6 text-bnb-accent" />
            </div>
            <div>
              <p className="text-2xl font-bold text-bnb-cream">{assets.length}</p>
              <p className="text-xs text-bnb-silver/60 uppercase tracking-wider">Total Assets</p>
            </div>
          </div>
        </Card>
        <Card variant="glass" className="p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-green-400/10 flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-bnb-cream">
                ${assets.reduce((sum, asset) => sum + asset.price_per_night, 0).toLocaleString()}
              </p>
              <p className="text-xs text-bnb-silver/60 uppercase tracking-wider">Potential Revenue</p>
            </div>
          </div>
        </Card>
        <Card variant="glass" className="p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-400/10 flex items-center justify-center">
              <Star className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-bnb-cream">
                {assets.length > 0 ? (assets.reduce((sum, asset) => sum + (asset.avgRating || 0), 0) / assets.length).toFixed(1) : '0'}
              </p>
              <p className="text-xs text-bnb-silver/60 uppercase tracking-wider">Avg Rating</p>
            </div>
          </div>
        </Card>
        <Card variant="glass" className="p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-purple-400/10 flex items-center justify-center">
              <Users className="w-6 h-6 text-purple-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-bnb-cream">
                {assets.reduce((sum, asset) => sum + asset.capacity, 0)}
              </p>
              <p className="text-xs text-bnb-silver/60 uppercase tracking-wider">Total Capacity</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}