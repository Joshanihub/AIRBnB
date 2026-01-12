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
    
    // In a real app, call API here
    // For now, update local state
    if (modalType === 'hide') {
      setData(prev => prev?.map(r => r.id === selectedReview.id ? { ...r, isHidden: !r.isHidden } : r) || null);
    } else {
      setData(prev => prev?.filter(r => r.id !== selectedReview.id) || null);
    }
    
    setIsModalOpen(false);
  };

  const columns = [
    {
      header: 'Reviewer',
      accessor: (item: Review) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center font-bold text-gray-400 text-xs">
            {item.userName.charAt(0)}
          </div>
          <div>
            <p className="font-bold text-gray-900 text-sm">{item.userName}</p>
            <p className="text-[10px] text-gray-400 uppercase font-bold">{item.date}</p>
          </div>
        </div>
      )
    },
    {
      header: 'Rating',
      accessor: (item: Review) => (
        <div className="flex items-center gap-1 text-yellow-400">
          <Star className="w-4 h-4 fill-current" />
          <span className="font-bold text-gray-900">{item.rating}</span>
        </div>
      )
    },
    {
      header: 'Comment',
      accessor: (item: Review) => (
        <p className="text-sm text-gray-600 max-w-md line-clamp-2">{item.comment}</p>
      )
    },
    {
      header: 'Visibility',
      accessor: (item: Review) => (
        <Badge variant={item.isHidden ? 'warning' : 'success'}>
          {item.isHidden ? 'Hidden' : 'Public'}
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
            className="h-8 gap-2"
            onClick={() => handleAction(item, 'hide')}
          >
            {item.isHidden ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4 text-gray-400" />}
            {item.isHidden ? 'Show' : 'Hide'}
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            className="h-8 w-8 p-0 hover:text-red-600"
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
          <h1 className="text-2xl font-bold text-gray-900">Reviews Moderation</h1>
          <p className="text-sm text-gray-500">Manage guest feedback and platform reputation.</p>
        </div>
        <div className="flex items-center gap-2 text-green-600 text-sm font-bold bg-green-50 px-3 py-1 rounded-full border border-green-100">
          <ShieldCheck className="w-4 h-4" /> Trusted Platform
        </div>
      </div>

      <DataTable columns={columns} data={reviews || []} isLoading={isLoading} />

      <ConfirmModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={confirmAction}
        title={modalType === 'hide' ? 'Change Visibility' : 'Delete Review'}
        message={modalType === 'hide' 
          ? `Are you sure you want to ${selectedReview?.isHidden ? 'show' : 'hide'} this review from the public website?`
          : 'This action is permanent. Are you sure you want to delete this guest review?'
        }
        confirmText={modalType === 'hide' ? 'Confirm' : 'Delete'}
        variant={modalType === 'hide' ? 'primary' : 'danger'}
      />
    </div>
  );
}
