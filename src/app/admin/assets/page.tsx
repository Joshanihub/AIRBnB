'use client';

import { useState, useCallback, useMemo } from 'react';
import { useAdminData } from '@/hooks/useAdminData';
import { adminApiService } from '@/services/admin/api';
import { DataTable } from '@/components/admin/DataTable';
import { Badge } from '@/components/admin/Badge';
import { Room } from '@/types';
import { Search, Plus, Edit2, Trash2, Home, MapPin, DollarSign, Users, X, Upload, CheckCircle2, Bed, Bath, Lock, ShieldCheck, FileText, Ban } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ConfirmModal } from '@/components/admin/ConfirmModal';
import { clsx } from 'clsx';
import axios from 'axios';

const MAX_IMAGES = 10;

export default function AssetsManagementPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [displaySearch, setDisplaySearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    price_per_night: '',
    capacity: '2',
    bedrooms: '1',
    beds: '1',
    baths: '1',
    address: '',
    description: '',
    about_space: '',
    self_check_in: false,
    cancellation_policy: '',
    images: [] as string[],
    house_rules: {
      positive: ['Check-in: After 3:00 PM', 'Checkout: 11:00 AM'],
      negative: ['No smoking', 'No parties']
    }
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
    if (e.key === 'Enter') setSearchQuery(displaySearch);
  };

  const executeSearch = () => setSearchQuery(displaySearch);

  const handleImageUpload = () => {
    if (formData.images.length >= MAX_IMAGES) return;
    const mockImages = [
      'https://images.unsplash.com/photo-1590490360182-c33d57733427',
      'https://images.unsplash.com/photo-1566073771259-6a8506099945',
      'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4'
    ];
    const randomImg = mockImages[Math.floor(Math.random() * mockImages.length)];
    setFormData(prev => ({ ...prev, images: [...prev.images, randomImg] }));
  };

  const removeImage = (index: number) => {
    setFormData(prev => ({ ...prev, images: prev.images.filter((_, i) => i !== index) }));
  };

  const handleDelete = (room: Room) => {
    setSelectedRoom(room);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedRoom) return;
    setIsDeleteModalOpen(false);
    // Add real delete API call here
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
      const res = await axios.post('http://localhost:5000/api/v1/rooms', {
        ...formData,
        price_per_night: parseInt(formData.price_per_night),
        capacity: parseInt(formData.capacity),
        bedrooms: parseInt(formData.bedrooms),
        beds: parseInt(formData.beds),
        baths: parseInt(formData.baths),
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.status === 201) {
        setData(prev => {
          const list = Array.isArray(prev) ? prev : prev?.data || [];
          return [res.data, ...list];
        });
        setIsAddModalOpen(false);
      }
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to create listing");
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
              <img src={item.images[0].image_url} alt={item.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-white/5 flex items-center justify-center text-bnb-silver/20"><Home className="w-4 h-4" /></div>
            )}
          </div>
          <div>
            <p className="font-bold text-bnb-cream text-sm">{item.name}</p>
            <div className="flex items-center gap-1 text-bnb-silver/40 text-[10px] uppercase font-bold tracking-widest mt-1">
              <MapPin className="w-3 h-3 text-bnb-accent" /> {item.address}
            </div>
          </div>
        </div>
      )
    },
    {
      header: 'Configuration',
      accessor: (item: any) => (
        <div className="flex gap-4">
          <div className="flex flex-col items-center">
            <Users className="w-3 h-3 text-bnb-silver/40" />
            <span className="text-[10px] font-bold text-bnb-cream mt-1">{item.capacity}</span>
          </div>
          <div className="flex flex-col items-center border-l border-white/5 pl-4">
            <Bed className="w-3 h-3 text-bnb-silver/40" />
            <span className="text-[10px] font-bold text-bnb-cream mt-1">{item.bedrooms}</span>
          </div>
          <div className="flex flex-col items-center border-l border-white/5 pl-4">
            <Bath className="w-3 h-3 text-bnb-silver/40" />
            <span className="text-[10px] font-bold text-bnb-cream mt-1">{item.baths}</span>
          </div>
        </div>
      )
    },
    {
      header: 'Performance',
      accessor: (item: Room) => (
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold text-bnb-cream">
            <DollarSign className="w-3 h-3 text-bnb-accent" />
            ${item.price_per_night} <span className="text-bnb-silver/40 font-medium">/ night</span>
          </div>
          {item.isGuestFavorite && (
            <div className="flex items-center gap-1 text-[9px] font-bold text-bnb-accent uppercase tracking-tighter">
              <ShieldCheck className="w-3 h-3" /> Guest Favorite
            </div>
          )}
        </div>
      )
    },
    {
      header: 'Actions',
      accessor: (item: Room) => (
        <div className="flex gap-2">
          <button className="h-9 w-9 flex items-center justify-center rounded-xl bg-white/5 border border-white/5 hover:border-bnb-accent/30 text-bnb-silver hover:text-bnb-accent transition-all"><Edit2 className="w-4 h-4" /></button>
          <button onClick={() => handleDelete(item)} className="h-9 w-9 flex items-center justify-center rounded-xl bg-white/5 border border-white/5 hover:border-red-500/30 text-bnb-silver hover:text-red-500 transition-all"><Trash2 className="w-4 h-4" /></button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-bnb-cream tracking-tight">Real Estate Assets</h1>
          <p className="text-sm font-medium text-bnb-silver/40 mt-1">Manage property details, house rules, and room configurations.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <div className="relative group">
            <button onClick={executeSearch} className="absolute left-4 top-1/2 -translate-y-1/2 hover:text-bnb-accent transition-colors">
              <Search className="w-4 h-4 text-bnb-silver/30" />
            </button>
            <input 
              type="text" placeholder="Press Enter to search..." value={displaySearch}
              onChange={(e) => setDisplaySearch(e.target.value)} onKeyDown={handleSearchKeyPress}
              className="bg-white/5 border border-white/5 rounded-2xl pl-12 pr-6 h-12 w-64 text-sm text-bnb-cream focus:ring-1 focus:ring-bnb-accent/50 outline-none transition-all placeholder:text-bnb-silver/20"
            />
          </div>
          <Button onClick={() => setIsAddModalOpen(true)} className="btn-primary h-12 gap-2 px-8">
            <Plus className="w-4 h-4" /> List New Property
          </Button>
        </div>
      </div>

      <div className="glass-panel rounded-[32px] overflow-hidden border-white/5 shadow-2xl">
        <DataTable columns={columns} data={filteredRooms} isLoading={isLoading} />
      </div>

      {isAddModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="glass-panel w-full max-w-4xl rounded-[40px] border-white/10 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
            <div className="p-8 border-b border-white/5 flex items-center justify-between shrink-0">
              <div>
                <h2 className="text-2xl font-bold text-bnb-cream tracking-tight">Configure Listing</h2>
                <p className="text-xs font-bold text-bnb-silver/40 uppercase tracking-widest mt-1">Real Data Deployment Mode</p>
              </div>
              <button onClick={() => setIsAddModalOpen(false)} className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-bnb-silver hover:text-bnb-cream transition-colors"><X className="w-5 h-5" /></button>
            </div>

            <form onSubmit={handleAddProperty} className="flex-1 overflow-y-auto p-10 space-y-12 custom-scrollbar">
              {/* 1. Basic Info */}
              <section className="space-y-6">
                <div className="flex items-center gap-2 mb-6">
                  <div className="w-1.5 h-6 bg-bnb-accent rounded-full" />
                  <h3 className="text-sm font-bold text-bnb-cream uppercase tracking-widest">Base Configuration</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Input label="Property Title" placeholder="e.g. Royal Ocean Villa" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                  <Input label="Price / Night ($)" type="number" placeholder="0.00" required value={formData.price_per_night} onChange={e => setFormData({...formData, price_per_night: e.target.value})} />
                  <Input label="Address" placeholder="Full physical location" required value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} />
                  <div className="grid grid-cols-4 gap-4">
                    <Input label="Guests" type="number" value={formData.capacity} onChange={e => setFormData({...formData, capacity: e.target.value})} />
                    <Input label="Bedrooms" type="number" value={formData.bedrooms} onChange={e => setFormData({...formData, bedrooms: e.target.value})} />
                    <Input label="Beds" type="number" value={formData.beds} onChange={e => setFormData({...formData, beds: e.target.value})} />
                    <Input label="Baths" type="number" value={formData.baths} onChange={e => setFormData({...formData, baths: e.target.value})} />
                  </div>
                </div>
              </section>

              {/* 2. Content */}
              <section className="space-y-6">
                <div className="flex items-center gap-2 mb-6">
                  <div className="w-1.5 h-6 bg-bnb-accent rounded-full" />
                  <h3 className="text-sm font-bold text-bnb-cream uppercase tracking-widest">Listing Details</h3>
                </div>
                <Input label="Short Summary" placeholder="Brief tagline..." value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
                <Input label="About this space" multiline placeholder="Deep dive into property features, view, and layout..." value={formData.about_space} onChange={e => setFormData({...formData, about_space: e.target.value})} />
              </section>

              {/* 3. Rules & Policies */}
              <section className="space-y-6">
                <div className="flex items-center gap-2 mb-6">
                  <div className="w-1.5 h-6 bg-bnb-accent rounded-full" />
                  <h3 className="text-sm font-bold text-bnb-cream uppercase tracking-widest">Policies & Access</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <label className="block text-[10px] font-bold text-bnb-silver/40 uppercase tracking-[0.2em]">Smart Access</label>
                    <button
                      type="button"
                      onClick={() => setFormData({...formData, self_check_in: !formData.self_check_in})}
                      className={clsx("w-full flex items-center justify-between p-4 rounded-2xl border transition-all", formData.self_check_in ? "bg-bnb-accent/10 border-bnb-accent/30 text-bnb-accent" : "bg-white/5 border-white/5 text-bnb-silver/40")}
                    >
                      <div className="flex items-center gap-3">
                        <Lock className="w-5 h-5" />
                        <span className="font-bold text-sm">Self Check-in (Smart Lock)</span>
                      </div>
                      <div className={clsx("w-5 h-5 rounded-full border-2 flex items-center justify-center", formData.self_check_in ? "border-bnb-accent bg-bnb-accent" : "border-white/10")}>
                        {formData.self_check_in && <CheckCircle2 className="w-3 h-3 text-white" />}
                      </div>
                    </button>
                  </div>
                  <Input label="Cancellation Policy" multiline placeholder="Describe refund timelines..." value={formData.cancellation_policy} onChange={e => setFormData({...formData, cancellation_policy: e.target.value})} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="p-6 rounded-3xl bg-green-500/5 border border-green-500/10 space-y-4">
                    <div className="flex items-center gap-2 text-green-400 font-bold text-xs uppercase tracking-widest">
                      <ShieldCheck className="w-4 h-4" /> Guest Expectations
                    </div>
                    {formData.house_rules.positive.map((rule, i) => (
                      <div key={i} className="flex items-center gap-3 text-sm text-bnb-silver/80">
                        <div className="w-1 h-1 rounded-full bg-green-500" /> {rule}
                      </div>
                    ))}
                  </div>
                  <div className="p-6 rounded-3xl bg-red-500/5 border border-red-500/10 space-y-4">
                    <div className="flex items-center gap-2 text-red-400 font-bold text-xs uppercase tracking-widest">
                      <Ban className="w-4 h-4" /> Prohibited Activities
                    </div>
                    {formData.house_rules.negative.map((rule, i) => (
                      <div key={i} className="flex items-center gap-3 text-sm text-bnb-silver/80">
                        <div className="w-1 h-1 rounded-full bg-red-500" /> {rule}
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* 4. Media */}
              <div className="space-y-4">
                <label className="block text-[10px] font-bold text-bnb-silver/40 uppercase tracking-[0.2em] ml-1">Media Assets ({formData.images.length}/{MAX_IMAGES})</label>
                <div className="grid grid-cols-2 sm:grid-cols-5 md:grid-cols-10 gap-4">
                  {formData.images.map((img, idx) => (
                    <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-white/10 group">
                      <img src={img} className="w-full h-full object-cover" alt="Upload" />
                      <button type="button" onClick={() => removeImage(idx)} className="absolute top-1 right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity"><X size={10} /></button>
                    </div>
                  ))}
                  {formData.images.length < MAX_IMAGES && (
                    <button type="button" onClick={handleImageUpload} className="aspect-square rounded-xl border-2 border-dashed border-white/10 bg-white/5 flex items-center justify-center hover:border-bnb-accent/40 transition-colors group">
                      <Upload className="w-5 h-5 text-bnb-silver/40 group-hover:text-bnb-accent" />
                    </button>
                  )}
                </div>
              </div>
            </form>

            <div className="p-8 border-t border-white/5 bg-white/[0.02] shrink-0 flex justify-end gap-4">
              <Button variant="ghost" type="button" onClick={() => setIsAddModalOpen(false)} className="text-bnb-silver font-bold uppercase tracking-widest text-[10px]">Discard</Button>
              <Button type="submit" isLoading={isSaving} className="btn-primary px-12 h-14 rounded-2xl shadow-xl shadow-bnb-accent/20">Publish Listing</Button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal 
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        title="Remove Listing"
        message="Are you sure you want to permanently remove this property? This action cannot be undone."
        confirmText="Remove Asset"
        variant="danger"
      />
    </div>
  );
}
