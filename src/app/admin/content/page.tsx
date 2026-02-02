'use client';

import { useState, useEffect, useCallback } from 'react';
import { Search, Plus, Edit2, Trash2, Image as ImageIcon, Tag, Calendar, Star, Eye, EyeOff, Save, X, Upload } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ConfirmModal } from '@/components/admin/ConfirmModal';
import { clsx } from 'clsx';
import api from '@/services/api';

interface Experience {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  duration: string;
  rating: number;
  image_url: string;
  is_featured: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export default function ContentManagementPage() {
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [filteredExperiences, setFilteredExperiences] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedExperience, setSelectedExperience] = useState<Experience | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    price: '',
    duration: '',
    rating: '',
    image_url: '',
    is_featured: false,
    is_active: true
  });

  const categories = [
    'Safari',
    'Water Sport',
    'Tour',
    'Activity',
    'Adventure',
    'Cultural',
    'Wellness',
    'Food & Drink'
  ];

  useEffect(() => {
    fetchExperiences();
  }, []);

  useEffect(() => {
    const filtered = experiences.filter(exp =>
      exp.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exp.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exp.description.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredExperiences(filtered);
  }, [experiences, searchQuery]);

  const fetchExperiences = async () => {
    try {
      const response = await api.get('/admin/experiences');
      setExperiences(response.data || []);
    } catch (error) {
      console.error('Failed to fetch experiences:', error);
      setExperiences([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddExperience = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const response = await api.post('/admin/experiences', {
        ...formData,
        price: parseFloat(formData.price),
        rating: parseFloat(formData.rating)
      });

      if (response.status === 201) {
        setExperiences(prev => [response.data, ...prev]);
        setIsAddModalOpen(false);
        resetForm();
      }
    } catch (error: any) {
      alert(error.response?.data?.message || "Failed to create experience");
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdateExperience = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedExperience) return;
    
    setIsSaving(true);
    try {
      const response = await api.put(`/admin/experiences/${selectedExperience.id}`, {
        ...formData,
        price: parseFloat(formData.price),
        rating: parseFloat(formData.rating)
      });

      if (response.status === 200) {
        setExperiences(prev => prev.map(exp => 
          exp.id === selectedExperience.id ? response.data : exp
        ));
        setIsEditModalOpen(false);
        resetForm();
      }
    } catch (error: any) {
      alert(error.response?.data?.message || "Failed to update experience");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteExperience = async () => {
    if (!selectedExperience) return;
    
    try {
      await api.delete(`/admin/experiences/${selectedExperience.id}`);
      setExperiences(prev => prev.filter(exp => exp.id !== selectedExperience.id));
      setIsDeleteModalOpen(false);
      setSelectedExperience(null);
    } catch (error: any) {
      alert(error.response?.data?.message || "Failed to delete experience");
    }
  };

  const toggleFeatured = async (experience: Experience) => {
    try {
      const response = await api.patch(`/admin/experiences/${experience.id}/toggle-featured`);
      setExperiences(prev => prev.map(exp => 
        exp.id === experience.id ? { ...exp, is_featured: !exp.is_featured } : exp
      ));
    } catch (error) {
      console.error('Failed to toggle featured status:', error);
    }
  };

  const toggleActive = async (experience: Experience) => {
    try {
      const response = await api.patch(`/admin/experiences/${experience.id}/toggle-active`);
      setExperiences(prev => prev.map(exp => 
        exp.id === experience.id ? { ...exp, is_active: !exp.is_active } : exp
      ));
    } catch (error) {
      console.error('Failed to toggle active status:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      category: '',
      price: '',
      duration: '',
      rating: '',
      image_url: '',
      is_featured: false,
      is_active: true
    });
    setSelectedExperience(null);
  };

  const openEditModal = (experience: Experience) => {
    setSelectedExperience(experience);
    setFormData({
      title: experience.title,
      description: experience.description,
      category: experience.category,
      price: experience.price.toString(),
      duration: experience.duration,
      rating: experience.rating.toString(),
      image_url: experience.image_url,
      is_featured: experience.is_featured,
      is_active: experience.is_active
    });
    setIsEditModalOpen(true);
  };

  const handleImageUpload = () => {
    // Mock image upload - replace with actual implementation
    const mockImages = [
      'https://images.unsplash.com/photo-1516422317184-268504999c4d',
      'https://images.unsplash.com/photo-1544551763-46a013bb70d5',
      'https://images.unsplash.com/photo-1534438327276-14e5300c3a48'
    ];
    const randomImg = mockImages[Math.floor(Math.random() * mockImages.length)];
    setFormData(prev => ({ ...prev, image_url: randomImg }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-bnb-accent border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-bnb-cream tracking-tight">Content Management</h1>
          <p className="text-sm font-medium text-bnb-silver/40 mt-1">Manage experiences, categories, and featured content.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <div className="relative group">
            <input
              type="text" 
              placeholder="Search experiences..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-white/5 border border-white/5 rounded-2xl pl-12 pr-6 h-12 w-64 text-sm text-bnb-cream focus:ring-1 focus:ring-bnb-accent/50 outline-none transition-all placeholder:text-bnb-silver/20"
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-bnb-silver/30" />
          </div>
          <Button onClick={() => setIsAddModalOpen(true)} className="btn-primary h-12 gap-2 px-8">
            <Plus className="w-4 h-4" /> Add Experience
          </Button>
        </div>
      </div>

      {/* Experiences Grid */}
      <div className="glass-panel rounded-[32px] overflow-hidden border-white/5 shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-white/[0.02] border-b border-white/5">
              <tr>
                <th className="text-left p-6 text-xs font-bold text-bnb-silver/40 uppercase tracking-widest">Experience</th>
                <th className="text-left p-6 text-xs font-bold text-bnb-silver/40 uppercase tracking-widest">Category</th>
                <th className="text-left p-6 text-xs font-bold text-bnb-silver/40 uppercase tracking-widest">Price</th>
                <th className="text-left p-6 text-xs font-bold text-bnb-silver/40 uppercase tracking-widest">Rating</th>
                <th className="text-left p-6 text-xs font-bold text-bnb-silver/40 uppercase tracking-widest">Status</th>
                <th className="text-left p-6 text-xs font-bold text-bnb-silver/40 uppercase tracking-widest">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredExperiences.map((experience) => (
                <tr key={experience.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                  <td className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-12 rounded-xl overflow-hidden glass-panel border-white/10 shrink-0">
                        {experience.image_url ? (
                          <img src={experience.image_url} alt={experience.title} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full bg-white/5 flex items-center justify-center text-bnb-silver/20">
                            <ImageIcon className="w-4 h-4" />
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="font-bold text-bnb-cream text-sm">{experience.title}</p>
                        <p className="text-bnb-silver/40 text-xs">{experience.duration}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-6">
                    <span className="px-3 py-1 rounded-full bg-bnb-accent/10 border border-bnb-accent/20 text-bnb-accent text-xs font-bold">
                      {experience.category}
                    </span>
                  </td>
                  <td className="p-6">
                    <p className="font-bold text-bnb-cream">${experience.price}</p>
                  </td>
                  <td className="p-6">
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                      <span className="text-bnb-cream font-bold">{experience.rating}</span>
                    </div>
                  </td>
                  <td className="p-6">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleFeatured(experience)}
                        className={clsx(
                          "px-2 py-1 rounded-lg text-xs font-bold transition-all",
                          experience.is_featured 
                            ? "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20" 
                            : "bg-white/5 text-bnb-silver/40 border border-white/10"
                        )}
                      >
                        {experience.is_featured ? 'Featured' : 'Regular'}
                      </button>
                      <button
                        onClick={() => toggleActive(experience)}
                        className={clsx(
                          "p-1.5 rounded-lg transition-all",
                          experience.is_active 
                            ? "text-green-400 hover:bg-green-400/10" 
                            : "text-red-400 hover:bg-red-400/10"
                        )}
                      >
                        {experience.is_active ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      </button>
                    </div>
                  </td>
                  <td className="p-6">
                    <div className="flex gap-2">
                      <button 
                        onClick={() => openEditModal(experience)}
                        className="h-9 w-9 flex items-center justify-center rounded-xl bg-white/5 border border-white/5 hover:border-bnb-accent/30 text-bnb-silver hover:text-bnb-accent transition-all"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => { setSelectedExperience(experience); setIsDeleteModalOpen(true); }}
                        className="h-9 w-9 flex items-center justify-center rounded-xl bg-white/5 border border-white/5 hover:border-red-500/30 text-bnb-silver hover:text-red-500 transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {filteredExperiences.length === 0 && (
          <div className="text-center py-20">
            <p className="text-bnb-silver/40">No experiences found</p>
          </div>
        )}
      </div>

      {/* Add Experience Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="glass-panel w-full max-w-2xl rounded-[40px] border-white/10 shadow-2xl max-h-[90vh] overflow-hidden">
            <div className="p-8 border-b border-white/5 flex items-center justify-between shrink-0">
              <div>
                <h2 className="text-2xl font-bold text-bnb-cream tracking-tight">Add New Experience</h2>
                <p className="text-xs font-bold text-bnb-silver/40 uppercase tracking-widest mt-1">Create a new experience for guests</p>
              </div>
              <button onClick={() => { setIsAddModalOpen(false); resetForm(); }} className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-bnb-silver hover:text-bnb-cream transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddExperience} className="flex-1 overflow-y-auto p-10 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input label="Experience Title" required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
                <Input label="Category" required>
                  <select 
                    className="w-full bg-white/5 border border-white/5 rounded-xl px-4 py-3 text-sm text-bnb-cream outline-none focus:border-bnb-accent/50 appearance-none"
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    required
                  >
                    <option value="">Select category</option>
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </Input>
                <Input label="Price ($)" type="number" required value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} />
                <Input label="Duration" required value={formData.duration} onChange={e => setFormData({...formData, duration: e.target.value})} />
                <Input label="Rating (0-5)" type="number" step="0.1" min="0" max="5" required value={formData.rating} onChange={e => setFormData({...formData, rating: e.target.value})} />
                <Input label="Image URL" value={formData.image_url} onChange={e => setFormData({...formData, image_url: e.target.value})} />
              </div>
              
              <div>
                <label className="block text-[10px] font-bold text-bnb-silver/40 uppercase tracking-[0.2em] mb-3">Description</label>
                <textarea
                  className="w-full bg-white/5 border border-white/5 rounded-xl px-4 py-3 text-sm text-bnb-cream outline-none focus:border-bnb-accent/50 min-h-[120px] resize-none"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  required
                />
              </div>

              <div className="flex items-center gap-6">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.is_featured}
                    onChange={(e) => setFormData({...formData, is_featured: e.target.checked})}
                    className="w-5 h-5 rounded border-white/10 bg-white/5 text-bnb-accent focus:ring-bnb-accent/50"
                  />
                  <span className="text-sm font-bold text-bnb-cream">Featured Experience</span>
                </label>
                
                <button type="button" onClick={handleImageUpload} className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/5 rounded-xl text-sm text-bnb-silver hover:text-bnb-cream hover:border-white/10 transition-all">
                  <Upload className="w-4 h-4" />
                  Upload Image
                </button>
              </div>
            </form>

            <div className="p-8 border-t border-white/5 bg-white/[0.02] flex justify-end gap-4">
              <Button variant="ghost" type="button" onClick={() => { setIsAddModalOpen(false); resetForm(); }}>Discard</Button>
              <Button type="submit" onClick={handleAddExperience} isLoading={isSaving} className="btn-primary px-12 h-14 rounded-2xl">Create Experience</Button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Experience Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="glass-panel w-full max-w-2xl rounded-[40px] border-white/10 shadow-2xl max-h-[90vh] overflow-hidden">
            <div className="p-8 border-b border-white/5 flex items-center justify-between shrink-0">
              <div>
                <h2 className="text-2xl font-bold text-bnb-cream tracking-tight">Edit Experience</h2>
                <p className="text-xs font-bold text-bnb-silver/40 uppercase tracking-widest mt-1">Update experience details</p>
              </div>
              <button onClick={() => { setIsEditModalOpen(false); resetForm(); }} className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-bnb-silver hover:text-bnb-cream transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateExperience} className="flex-1 overflow-y-auto p-10 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input label="Experience Title" required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
                <Input label="Category" required>
                  <select 
                    className="w-full bg-white/5 border border-white/5 rounded-xl px-4 py-3 text-sm text-bnb-cream outline-none focus:border-bnb-accent/50 appearance-none"
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    required
                  >
                    <option value="">Select category</option>
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </Input>
                <Input label="Price ($)" type="number" required value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} />
                <Input label="Duration" required value={formData.duration} onChange={e => setFormData({...formData, duration: e.target.value})} />
                <Input label="Rating (0-5)" type="number" step="0.1" min="0" max="5" required value={formData.rating} onChange={e => setFormData({...formData, rating: e.target.value})} />
                <Input label="Image URL" value={formData.image_url} onChange={e => setFormData({...formData, image_url: e.target.value})} />
              </div>
              
              <div>
                <label className="block text-[10px] font-bold text-bnb-silver/40 uppercase tracking-[0.2em] mb-3">Description</label>
                <textarea
                  className="w-full bg-white/5 border border-white/5 rounded-xl px-4 py-3 text-sm text-bnb-cream outline-none focus:border-bnb-accent/50 min-h-[120px] resize-none"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  required
                />
              </div>

              <div className="flex items-center gap-6">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.is_featured}
                    onChange={(e) => setFormData({...formData, is_featured: e.target.checked})}
                    className="w-5 h-5 rounded border-white/10 bg-white/5 text-bnb-accent focus:ring-bnb-accent/50"
                  />
                  <span className="text-sm font-bold text-bnb-cream">Featured Experience</span>
                </label>
                
                <button type="button" onClick={handleImageUpload} className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/5 rounded-xl text-sm text-bnb-silver hover:text-bnb-cream hover:border-white/10 transition-all">
                  <Upload className="w-4 h-4" />
                  Upload Image
                </button>
              </div>
            </form>

            <div className="p-8 border-t border-white/5 bg-white/[0.02] flex justify-end gap-4">
              <Button variant="ghost" type="button" onClick={() => { setIsEditModalOpen(false); resetForm(); }}>Discard</Button>
              <Button type="submit" onClick={handleUpdateExperience} isLoading={isSaving} className="btn-primary px-12 h-14 rounded-2xl">Update Experience</Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal 
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDeleteExperience}
        title="Delete Experience"
        message="Are you sure you want to delete this experience? This action cannot be undone."
        confirmText="Delete"
        variant="danger"
      />
    </div>
  );
}
