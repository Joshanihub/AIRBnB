'use client';

import { useState, useCallback, useMemo, useRef } from 'react';
import { useAdminData } from '@/hooks/useAdminData';
import { adminApiService } from '@/services/admin/api';
import { DataTable } from '@/components/admin/DataTable';
import { Badge } from '@/components/admin/Badge';
import { Room } from '@/types';
import { Search, Filter, Plus, Edit2, Trash2, Home, MapPin, DollarSign, Users, X, Upload, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ConfirmModal } from '@/components/admin/ConfirmModal';
import { clsx } from 'clsx';

const MAX_IMAGES = 5;

export default function AssetsManagementPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [displaySearch, setDisplaySearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  
  // New Property Form State
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    price_per_night: '',
    capacity: '',
    address: '',
    description: '',
    images: [] as string[],
    amenities: [] as string[]
  });

  const fetchRooms = useCallback(() => adminApiService.getRooms(), []);
  const { data: roomsResponse, isLoading, setData } = useAdminData(fetchRooms);

  const filteredRooms = useMemo(() => {
    const roomsList = Array.isArray(roomsResponse) ? roomsResponse : roomsResponse?.data || [];
    if (!roomsList || !Array.isArray(roomsList)) return [];

    return roomsList.filter(room => {
      const matchesSearch = 
        room.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        room.address?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        room.id.toString().includes(searchQuery);
      
      const matchesStatus = filterStatus === 'all' || 
        (filterStatus === 'active' ? room.is_active : !room.is_active);
      
      return matchesSearch && matchesStatus;
    });
  }, [roomsResponse, searchQuery, filterStatus]);

  const handleSearchKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      setSearchQuery(displaySearch);
    }
  };

  const executeSearch = () => {
    setSearchQuery(displaySearch);
  };

  const handleImageUpload = () => {
    if (formData.images.length >= MAX_IMAGES) {
      alert(`You can only upload up to ${MAX_IMAGES} images.`);
      return;
    }
    // Mock upload
    const mockImages = [
      'https://images.unsplash.com/photo-1590490360182-c33d57733427',
      'https://images.unsplash.com/photo-1566073771259-6a8506099945',
      'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4'
    ];
    const randomImg = mockImages[Math.floor(Math.random() * mockImages.length)];
    setFormData(prev => ({
      ...prev,
      images: [...prev.images, randomImg]
    }));
  };

  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const handleDelete = (room: Room) => {
    setSelectedRoom(room);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedRoom) return;
    setData(prev => {
      if (Array.isArray(prev)) return prev.filter(r => r.id !== selectedRoom.id);
      if (prev?.data) return { ...prev, data: prev.data.filter((r: Room) => r.id !== selectedRoom.id) };
      return null;
    });
    setIsDeleteModalOpen(false);
  };

  const handleAddProperty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.images.length === 0) {
      alert('Please add at least one image.');
      return;
    }
    setIsSaving(true);
    
    try {
      const token = localStorage.getItem('bnb_token');
      const res = await fetch('http://localhost:5000/api/v1/rooms', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...formData,
          price_per_night: parseInt(formData.price_per_night),
          capacity: parseInt(formData.capacity),
          latitude: -1.286389,
          longitude: 36.817223,
          is_active: true
        })
      });

      if (res.ok) {
        const newRoom = await res.json();
        setData(prev => {
          if (Array.isArray(prev)) return [newRoom, ...prev];
          if (prev?.data) return { ...prev, data: [newRoom, ...prev.data] };
          return [newRoom];
        });
        setIsAddModalOpen(false);
        setFormData({ name: '', price_per_night: '', capacity: '', address: '', description: '', images: [], amenities: [] });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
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
          <p className="text-sm font-medium text-bnb-silver/40 mt-1">Manage property listings and live experience representation.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <div className="relative group">
            <button
              onClick={executeSearch}
              className="absolute left-4 top-1/2 -translate-y-1/2 hover:text-bnb-accent transition-colors"
            >
              <Search className="w-4 h-4 text-bnb-silver/30" />
            </button>
            <input 
              type="text" 
              placeholder="Press Enter to search..."
              value={displaySearch}
              onChange={(e) => setDisplaySearch(e.target.value)}
              onKeyDown={handleSearchKeyPress}
              className="bg-white/5 border border-white/5 rounded-2xl pl-12 pr-6 h-12 w-64 text-sm text-bnb-cream focus:ring-1 focus:ring-bnb-accent/50 outline-none transition-all placeholder:text-bnb-silver/20"
            />
          </div>
          <div className="flex bg-white/5 p-1 rounded-2xl border border-white/5">
            <button onClick={() => setFilterStatus('all')} className={clsx("px-4 py-2 rounded-xl text-[10px] font-bold uppercase transition-all", filterStatus === 'all' ? "bg-bnb-accent text-bnb-cream" : "text-bnb-silver/40")}>All</button>
            <button onClick={() => setFilterStatus('active')} className={clsx("px-4 py-2 rounded-xl text-[10px] font-bold uppercase transition-all", filterStatus === 'active' ? "bg-bnb-accent text-bnb-cream" : "text-bnb-silver/40")}>Active</button>
            <button onClick={() => setFilterStatus('inactive')} className={clsx("px-4 py-2 rounded-xl text-[10px] font-bold uppercase transition-all", filterStatus === 'inactive' ? "bg-bnb-accent text-bnb-cream" : "text-bnb-silver/40")}>Inactive</button>
          </div>
          <Button onClick={() => setIsAddModalOpen(true)} className="btn-primary h-12 gap-2 px-8">
            <Plus className="w-4 h-4" /> List New Property
          </Button>
        </div>
      </div>

      <div className="glass-panel rounded-[32px] overflow-hidden border-white/5 shadow-2xl">
        <DataTable columns={columns} data={filteredRooms} isLoading={isLoading} />
      </div>

      {/* Add Property Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="glass-panel w-full max-w-2xl rounded-[40px] border-white/10 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
            <div className="p-8 border-b border-white/5 flex items-center justify-between shrink-0">
              <div>
                <h2 className="text-2xl font-bold text-bnb-cream tracking-tight">List New Asset</h2>
                <p className="text-xs font-bold text-bnb-silver/40 uppercase tracking-widest mt-1">Property Deployment Console</p>
              </div>
              <button onClick={() => setIsAddModalOpen(false)} className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-bnb-silver hover:text-bnb-cream transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddProperty} className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input label="Property Title" placeholder="e.g. Royal Ocean Villa" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} aria-required="true" />
                <Input label="Price / Night ($)" type="number" placeholder="0.00" required value={formData.price_per_night} onChange={e => setFormData({...formData, price_per_night: e.target.value})} aria-required="true" min="1" />
                <Input label="Capacity (Guests)" type="number" placeholder="1" required value={formData.capacity} onChange={e => setFormData({...formData, capacity: e.target.value})} aria-required="true" min="1" />
                <Input label="Physical Address" placeholder="Mombasa, North Coast" required value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} aria-required="true" />
              </div>

              <Input label="Property Description" multiline placeholder="Describe the luxury experience..." required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} aria-required="true" />

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="block text-[10px] font-bold text-bnb-silver/40 uppercase tracking-[0.2em] ml-1">Media Assets ({formData.images.length}/{MAX_IMAGES})</label>
                  <span className="text-[10px] text-bnb-silver/30 font-bold uppercase tracking-widest">Required</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                  {formData.images.map((img, idx) => (
                    <div key={idx} className="relative aspect-square rounded-2xl overflow-hidden border border-white/10 group">
                      <img src={img} className="w-full h-full object-cover" alt={`Upload ${idx + 1}`} />
                      <button
                        type="button"
                        onClick={() => removeImage(idx)}
                        className="absolute top-1 right-1 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                  {formData.images.length < MAX_IMAGES && (
                    <button
                      type="button"
                      onClick={handleImageUpload}
                      className="aspect-square rounded-2xl border-2 border-dashed border-white/10 bg-white/5 flex flex-col items-center justify-center gap-2 hover:border-bnb-accent/40 transition-colors group"
                    >
                      <Upload className="w-6 h-6 text-bnb-silver/40 group-hover:text-bnb-accent" />
                      <span className="text-[8px] font-bold text-bnb-silver/20 uppercase tracking-widest">Add Photo</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="p-6 rounded-3xl bg-bnb-accent/[0.03] border border-bnb-accent/10 flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-bnb-accent/10 flex items-center justify-center text-bnb-accent shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-bnb-cream">Ready for Deployment</p>
                  <p className="text-xs text-bnb-silver/60 mt-1 leading-relaxed">Listing this property will make it instantly available for guest discovery and real-time booking based on your configuration.</p>
                </div>
              </div>
            </form>

            <div className="p-8 border-t border-white/5 bg-white/[0.02] shrink-0 flex justify-end gap-4">
              <Button variant="ghost" type="button" onClick={() => setIsAddModalOpen(false)} className="text-bnb-silver">Discard</Button>
              <Button type="submit" isLoading={isSaving} className="btn-primary px-12">Publish Property</Button>
            </div>
          </div>
        </div>
      )}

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
