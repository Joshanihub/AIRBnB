import assert from 'node:assert/strict';
import test from 'node:test';
import {
  AVAILABILITY_BLOCKING_BOOKING_STATUSES,
  bookingDateRangesOverlap,
  isAvailabilityBlockingBookingStatus,
} from '../src/utils/booking-overlap.js';

const date = (value: string) => new Date(value);

test('checkout-exclusive ranges allow back-to-back bookings', () => {
  assert.equal(
    bookingDateRangesOverlap(
      date('2026-07-12T00:00:00.000Z'),
      date('2026-07-14T00:00:00.000Z'),
      date('2026-07-10T00:00:00.000Z'),
      date('2026-07-12T00:00:00.000Z'),
    ),
    false,
  );
});

test('overlapping ranges are rejected, including same-day overlaps', () => {
  assert.equal(
    bookingDateRangesOverlap(
      date('2026-07-11T00:00:00.000Z'),
      date('2026-07-13T00:00:00.000Z'),
      date('2026-07-10T00:00:00.000Z'),
      date('2026-07-12T00:00:00.000Z'),
    ),
    true,
  );
  assert.equal(
    bookingDateRangesOverlap(
      date('2026-07-11T12:00:00.000Z'),
      date('2026-07-13T00:00:00.000Z'),
      date('2026-07-10T00:00:00.000Z'),
      date('2026-07-12T00:00:00.000Z'),
    ),
    true,
  );
});

test('only pending and confirmed bookings block availability', () => {
  assert.deepEqual(AVAILABILITY_BLOCKING_BOOKING_STATUSES, ['PENDING', 'CONFIRMED']);
  assert.equal(isAvailabilityBlockingBookingStatus('PENDING'), true);
  assert.equal(isAvailabilityBlockingBookingStatus('CONFIRMED'), true);
  assert.equal(isAvailabilityBlockingBookingStatus('CANCELLED'), false);
  assert.equal(isAvailabilityBlockingBookingStatus('COMPLETED'), false);
});
