export const AVAILABILITY_BLOCKING_BOOKING_STATUSES = ['PENDING', 'CONFIRMED'] as const;

export function isAvailabilityBlockingBookingStatus(status: string): boolean {
  return (AVAILABILITY_BLOCKING_BOOKING_STATUSES as readonly string[]).includes(status);
}

export function bookingDateRangesOverlap(
  checkIn: Date,
  checkOut: Date,
  existingCheckIn: Date,
  existingCheckOut: Date,
): boolean {
  return checkIn < existingCheckOut && checkOut > existingCheckIn;
}
