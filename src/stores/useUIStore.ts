import { create } from 'zustand';

interface UIState {
  isMobileMenuOpen: boolean;
  isLoginModalOpen: boolean;
  isRegisterModalOpen: boolean;
  isSearchDrawerOpen: boolean;
  
  toggleMobileMenu: () => void;
  setMobileMenuOpen: (isOpen: boolean) => void;
  
  openLoginModal: () => void;
  closeLoginModal: () => void;
  
  openRegisterModal: () => void;
  closeRegisterModal: () => void;
  
  openSearchDrawer: () => void;
  closeSearchDrawer: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  isMobileMenuOpen: false,
  isLoginModalOpen: false,
  isRegisterModalOpen: false,
  isSearchDrawerOpen: false,
  
  toggleMobileMenu: () => set((state) => ({ isMobileMenuOpen: !state.isMobileMenuOpen })),
  setMobileMenuOpen: (isOpen) => set({ isMobileMenuOpen: isOpen }),
  
  openLoginModal: () => set({ isLoginModalOpen: true, isRegisterModalOpen: false }),
  closeLoginModal: () => set({ isLoginModalOpen: false }),
  
  openRegisterModal: () => set({ isRegisterModalOpen: true, isLoginModalOpen: false }),
  closeRegisterModal: () => set({ isRegisterModalOpen: false }),
  
  openSearchDrawer: () => set({ isSearchDrawerOpen: true }),
  closeSearchDrawer: () => set({ isSearchDrawerOpen: false }),
}));
