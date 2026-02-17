'use client';

import React, { useState, createContext, useContext } from 'react';

interface ShareModalData {
  roomName: string;
  roomId: number;
  roomImage?: string;
  location?: string;
  rating?: number;
  reviews?: number;
  bedrooms?: number;
  beds?: number;
  baths?: number;
  type?: 'room' | 'experience' | 'service';
}

interface ShareModalContextType {
  isOpen: boolean;
  shareData: ShareModalData | null;
  openShareModal: (data: ShareModalData) => void;
  closeShareModal: () => void;
}

const ShareModalContext = createContext<ShareModalContextType | undefined>(undefined);

export const ShareModalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [shareData, setShareData] = useState<ShareModalData | null>(null);

  const openShareModal = (data: ShareModalData) => {
    setShareData(data);
    setIsOpen(true);
  };

  const closeShareModal = () => {
    setIsOpen(false);
    setShareData(null);
  };

  return (
    <ShareModalContext.Provider value={{ isOpen, shareData, openShareModal, closeShareModal }}>
      {children}
    </ShareModalContext.Provider>
  );
};

export const useShareModal = () => {
  const context = useContext(ShareModalContext);
  if (context === undefined) {
    throw new Error('useShareModal must be used within a ShareModalProvider');
  }
  return context;
};
