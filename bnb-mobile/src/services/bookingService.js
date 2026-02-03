import { bookingsAPI } from './api';

export const bookingService = {
  // Create a new booking
  createBooking: async (bookingData, token) => {
    try {
      const response = await bookingsAPI.create(bookingData, token);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Get user's bookings
  getUserBookings: async (token) => {
    try {
      const response = await bookingsAPI.getUserBookings(token);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Get host's bookings
  getHostBookings: async (token) => {
    try {
      const response = await bookingsAPI.getHostBookings(token);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Update booking status
  updateBookingStatus: async (bookingId, status, token) => {
    try {
      const response = await bookingsAPI.updateStatus(bookingId, status, token);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Cancel booking
  cancelBooking: async (bookingId, token) => {
    try {
      const response = await bookingsAPI.cancel(bookingId, token);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Calculate booking total
  calculateTotal: (room, checkIn, checkOut) => {
    const nights = Math.ceil((new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24));
    const basePrice = room.price_per_night * nights;
    
    // Add service fees
    const serviceFee = Math.round(basePrice * 0.12); // 12% service fee
    const cleaningFee = room.cleaning_fee || 0;
    const taxes = Math.round(basePrice * 0.08); // 8% taxes
    
    return {
      basePrice,
      serviceFee,
      cleaningFee,
      taxes,
      total: basePrice + serviceFee + cleaningFee + taxes,
      nights
    };
  },

  // Check availability
  checkAvailability: async (roomId, checkIn, checkOut) => {
    try {
      const response = await bookingsAPI.getAll({
        room_id: roomId,
        check_in: checkIn,
        check_out: checkOut,
        status: 'confirmed'
      });
      return response.data.length === 0;
    } catch (error) {
      console.error('Error checking availability:', error);
      return false;
    }
  }
};
