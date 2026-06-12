'use client';

import React, { createContext, useContext, useState } from 'react';

interface ModalOverlayContextType {
  isAnyModalOpen: boolean;
  registerModal: (id: string) => void;
  unregisterModal: (id: string) => void;
}

const ModalOverlayContext = createContext<ModalOverlayContextType | undefined>(undefined);

export function ModalOverlayProvider({ children }: { children: React.ReactNode }) {
  const [openModals, setOpenModals] = useState<Set<string>>(new Set());

  const registerModal = (id: string) => {
    setOpenModals((prev) => {
      const newSet = new Set(prev);
      newSet.add(id);
      return newSet;
    });
  };

  const unregisterModal = (id: string) => {
    setOpenModals((prev) => {
      const newSet = new Set(prev);
      newSet.delete(id);
      return newSet;
    });
  };

  const isAnyModalOpen = openModals.size > 0;

  return (
    <ModalOverlayContext.Provider value={{ isAnyModalOpen, registerModal, unregisterModal }}>
      {children}

      {/* Global modal overlay backdrop - visible when any modal is open */}
      {isAnyModalOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 transition-opacity duration-200"
          aria-hidden="true"
        />
      )}
    </ModalOverlayContext.Provider>
  );
}

export function useModalOverlay() {
  const context = useContext(ModalOverlayContext);
  if (context === undefined) {
    throw new Error('useModalOverlay must be used within ModalOverlayProvider');
  }
  return context;
}
