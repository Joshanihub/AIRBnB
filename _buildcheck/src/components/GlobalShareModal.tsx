'use client';

import { useShareModal } from '@/hooks/useShareModal';
import { ShareModal } from '@/components/ShareModal';

export const GlobalShareModal = () => {
  const { isOpen, shareData, closeShareModal } = useShareModal();
  
  if (!isOpen || !shareData) return null;
  
  return (
    <ShareModal
      isOpen={isOpen}
      onClose={closeShareModal}
      roomName={shareData.roomName}
      roomId={shareData.roomId}
      roomImage={shareData.roomImage}
    />
  );
};
