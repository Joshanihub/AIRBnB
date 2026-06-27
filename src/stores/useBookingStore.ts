import { create } from 'zustand';

interface BookingState {
  roomId: string | null;
  checkIn: Date | null;
  checkOut: Date | null;
  guests: number;
  totalPrice: number;
  setDates: (checkIn: Date | null, checkOut: Date | null) => void;
  setGuests: (guests: number) => void;
  setRoomId: (roomId: string) => void;
  setTotalPrice: (price: number) => void;
  resetBooking: () => void;
}

export const useBookingStore = create<BookingState>((set) => ({
  roomId: null,
  checkIn: null,
  checkOut: null,
  guests: 1,
  totalPrice: 0,
  
  setDates: (checkIn, checkOut) => set({ checkIn, checkOut }),
  setGuests: (guests) => set({ guests }),
  setRoomId: (roomId) => set({ roomId }),
  setTotalPrice: (totalPrice) => set({ totalPrice }),
  
  resetBooking: () => set({
    roomId: null,
    checkIn: null,
    checkOut: null,
    guests: 1,
    totalPrice: 0,
  }),
}));
