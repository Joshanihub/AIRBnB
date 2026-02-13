'use client';

import { useState } from 'react';
import { useAdminData } from '@/hooks/useAdminData';
import { adminApiService } from '@/services/admin/api';
import { DataTable } from '@/components/admin/DataTable';
import { Badge } from '@/components/admin/Badge';
import { Review } from '@/types';
import { Star, EyeOff, Eye, Trash2, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ConfirmModal } from '@/components/admin/ConfirmModal';

export default function ReviewsModerationPage() {
  const { data: reviews, isLoading, setData } = useAdminData(adminApiService.getReviews);
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'hide' | 'delete'>('hide');

  const handleAction = (review: Review, type: 'hide' | 'delete') => {
    setSelectedReview(review);
    setModalType(type);
    setIsModalOpen(true);
  };

  const confirmAction = async () => {
    if (!selectedReview) return;

    try {
      if (modalType === 'hide') {
        const updated = await adminApiService.setReviewVisibility(selectedReview.id, !selectedReview.is_visible);
        setData(prev => prev?.map(r => r.id === selectedReview.id ? { ...r, ...updated } : r) || null);
      } else {
        await adminApiService.deleteReview(selectedReview.id);
        setData(prev => prev?.filter(r => r.id !== selectedReview.id) || null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsModalOpen(false);
    }
  };

  const columns = [
    {
      header: 'Reviewer',
      accessor: (item: Review) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center font-bold text-bnb-silver text-xs">
            {item.user_name?.charAt(0) || 'U'}
          </div>
          <div>
            <p className="font-bold text-bnb-cream text-sm">{item.user_name || 'Anonymous'}</p>
            <p className="text-[10px] text-bnb-silver/60 uppercase font-bold">
               {item.created_at ? new Date(item.created_at).toLocaleDateString() : 'Recent'}
            </p>
          </div>
        </div>
      )
    },
    {
      header: 'Rating',
      accessor: (item: Review) => (
        <div className="flex items-center gap-1 text-bnb-accent">
          <Star className="w-4 h-4 fill-current" />
          <span className="font-bold text-bnb-cream">{item.rating}</span>
        </div>
      )
    },
    {
      header: 'Comment',
      accessor: (item: Review) => (
        <p className="text-sm text-bnb-silver/80 max-w-md line-clamp-2">{item.comment}</p>
      )
    },
    {
      header: 'Visibility',
      accessor: (item: Review) => (
        <Badge variant={!item.is_visible ? 'warning' : 'success'}>
          {item.is_visible ? 'Public' : 'Hidden'}
        </Badge>
      )
    },
    {
      header: 'Actions',
      accessor: (item: Review) => (
        <div className="flex gap-2">
          <Button 
            variant="ghost" 
            size="sm" 
            className="h-8 gap-2 text-bnb-silver hover:text-bnb-accent"
            onClick={() => handleAction(item, 'hide')}
          >
            {item.is_visible ? <EyeOff className="w-4 h-4 text-bnb-silver/40" /> : <Eye className="w-4 h-4" />}
            {item.is_visible ? 'Hide' : 'Show'}
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            className="h-8 w-8 p-0 text-bnb-silver hover:text-red-500"
            onClick={() => handleAction(item, 'delete')}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-bnb-cream">Reviews Moderation</h1>
          <p className="text-sm text-bnb-silver/60">Manage guest feedback and platform reputation.</p>
        </div>
        <div className="flex items-center gap-2 text-green-400 text-sm font-bold bg-green-500/10 px-3 py-1 rounded-full border border-green-500/20">
          <ShieldCheck className="w-4 h-4" /> Trusted Platform
        </div>
      </div>

      <div className="glass-panel rounded-3xl overflow-hidden">
        <DataTable columns={columns} data={reviews || []} isLoading={isLoading} />
      </div>

      <ConfirmModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={confirmAction}
        title={modalType === 'hide' ? 'Change Visibility' : 'Delete Review'}
        message={modalType === 'hide' 
          ? `Are you sure you want to ${selectedReview?.is_visible ? 'hide' : 'show'} this review from the public website?`
          : 'This action is permanent. Are you sure you want to delete this guest review?'
        }
        confirmText={modalType === 'hide' ? 'Confirm' : 'Delete'}
        variant={modalType === 'hide' ? 'primary' : 'danger'}
      />
    </div>
  );
}