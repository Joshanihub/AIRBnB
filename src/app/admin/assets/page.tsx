'use client';

import { useState, useCallback, useMemo } from 'react';
import { useAdminData } from '@/hooks/useAdminData';
import { adminApiService } from '@/services/admin/api';
import { DataTable } from '@/components/admin/DataTable';
import { Badge } from '@/components/admin/Badge';
import { Room } from '@/types';
import { Search, Filter, Plus, Edit2, Archive, Trash2, Home, MapPin, DollarSign, Users } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ConfirmModal } from '@/components/admin/ConfirmModal';

export default function AssetsManagementPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);

  const fetchRooms = useCallback(() => adminApiService.getRooms(), []);
  const { data: rooms, isLoading, setData } = useAdminData(fetchRooms);

  const filteredRooms = useMemo(() => {
    if (!rooms) return [];
    return rooms.filter(room => {
      const matchesSearch = 
        room.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        room.address?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        room.id.toString().includes(searchQuery);
      
      const matchesStatus = filterStatus === 'all' || 
        (filterStatus === 'active' ? room.is_active : !room.is_active);
      
      return matchesSearch && matchesStatus;
    });
  }, [rooms, searchQuery, filterStatus]);

  const handleDelete = (room: Room) => {
    setSelectedRoom(room);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedRoom) return;
    setData(prev => prev?.filter(r => r.id !== selectedRoom.id) || null);
    setIsDeleteModalOpen(false);
  };

  const columns = [
    {
      header: 'Property Details',
      accessor: (item: Room) => (
        <div className="flex items-center gap-4">
          <div className="w-16 h-12 rounded-xl overflow-hidden glass-panel border-white/10 shrink-0">
            {item.images?.[0] ? (
              <img src={item.images[0]} alt={item.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-white/5 flex items-center justify-center text-bnb-silver/20">
                <Home className="w-4 h-4" />
              </div>
            )}
          </div>
          <div>
            <p className="font-bold text-bnb-cream text-sm">{item.name}</p>
            <div className="flex items-center gap-1 text-bnb-silver/40 text-[10px] uppercase font-bold tracking-widest mt-1">
              <MapPin className="w-3 h-3 text-bnb-accent" />
              {item.address || 'Location Pending'}
            </div>
          </div>
        </div>
      )
    },
    {
      header: 'Performance',
      accessor: (item: Room) => (
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-bold text-bnb-cream">
            <DollarSign className="w-3 h-3 text-bnb-accent" />
            ${item.price_per_night} <span className="text-bnb-silver/40 font-medium">/ night</span>
          </div>
          <div className="flex items-center gap-2 text-xs font-bold text-bnb-cream">
            <Users className="w-3 h-3 text-bnb-accent" />
            {item.capacity} <span className="text-bnb-silver/40 font-medium">max guests</span>
          </div>
        </div>
      )
    },
    {
      header: 'Status',
      accessor: (item: Room) => (
        <Badge variant={item.is_active ? 'success' : 'error'}>
          {item.is_active ? 'Active' : 'Inactive'}
        </Badge>
      )
    },
    {
      header: 'Actions',
      accessor: (item: Room) => (
        <div className="flex gap-2">
          <button className="h-9 w-9 flex items-center justify-center rounded-xl bg-white/5 border border-white/5 hover:border-bnb-accent/30 text-bnb-silver hover:text-bnb-accent transition-all">
            <Edit2 className="w-4 h-4" />
          </button>
          <button 
            onClick={() => handleDelete(item)}
            className="h-9 w-9 flex items-center justify-center rounded-xl bg-white/5 border border-white/5 hover:border-red-500/30 text-bnb-silver hover:text-red-500 transition-all"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-bnb-cream tracking-tight">Real Estate Assets</h1>
          <p className="text-sm font-medium text-bnb-silver/40 mt-1">Manage property listings, pricing, and availability status.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-bnb-silver/30 group-focus-within:text-bnb-accent transition-colors" />
            <input 
              type="text" 
              placeholder="Search properties..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-white/5 border border-white/5 rounded-2xl pl-12 pr-6 h-12 w-64 text-sm text-bnb-cream focus:ring-1 focus:ring-bnb-accent/50 outline-none transition-all placeholder:text-bnb-silver/20"
            />
          </div>
          <Button className="btn-primary h-12 gap-2 px-8">
            <Plus className="w-4 h-4" /> List New Property
          </Button>
        </div>
      </div>

      <div className="glass-panel rounded-[32px] overflow-hidden border-white/5 shadow-2xl">
        <DataTable columns={columns} data={filteredRooms} isLoading={isLoading} />
      </div>

      <ConfirmModal 
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        title="Remove Listing"
        message="Are you sure you want to permanently remove this property listing? All associated image and booking links will be affected."
        confirmText="Remove Asset"
        variant="danger"
      />
    </div>
  );
}
