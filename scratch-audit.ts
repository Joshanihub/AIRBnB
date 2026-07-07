import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://tdinzhvuanppoitiweqt.supabase.co';
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRkaW56aHZ1YW5wcG9pdGl3ZXF0Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4MDEzODEyNiwiZXhwIjoyMDk1NzE0MTI2fQ.SY9dZIhe-RZ5R2L-1-YZKsCnltOV3rahZQ4ISsQMZek';

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

async function runAudit() {
  console.log('Starting historical data integrity audit on bookings...\n');

  // 1. Fetch all bookings that are confirmed or pending
  const { data: bookings, error } = await supabase
    .from('Booking')
    .select('*, Room (id, price_per_night)');

  if (error) {
    console.error('Failed to fetch bookings:', error);
    return;
  }

  if (!bookings || bookings.length === 0) {
    console.log('No relevant bookings found to audit.');
    return;
  }

  console.log(`Found ${bookings.length} bookings to audit.\n`);

  // Check 1: Overlapping dates for the same room
  const overlaps: any[] = [];
  const roomBookings: Record<number, any[]> = {};

  for (const b of bookings) {
    if (!roomBookings[b.room_id]) {
      roomBookings[b.room_id] = [];
    }
    
    // Check against existing bookings for this room
    const checkIn = new Date(b.check_in).getTime();
    const checkOut = new Date(b.check_out).getTime();

    for (const existing of roomBookings[b.room_id]) {
      const eCheckIn = new Date(existing.check_in).getTime();
      const eCheckOut = new Date(existing.check_out).getTime();

      // Check for overlap: (StartA < EndB) and (EndA > StartB)
      if (checkIn < eCheckOut && checkOut > eCheckIn) {
        overlaps.push({
          room_id: b.room_id,
          booking1: b.id,
          booking2: existing.id,
          dates1: `${b.check_in} to ${b.check_out}`,
          dates2: `${existing.check_in} to ${existing.check_out}`
        });
      }
    }
    roomBookings[b.room_id].push(b);
  }

  console.log('=== OVERLAPPING BOOKINGS ===');
  if (overlaps.length > 0) {
    console.log(`WARNING: Found ${overlaps.length} overlapping bookings!`);
    console.table(overlaps);
  } else {
    console.log('✅ No overlapping bookings found.');
  }

  // Check 2: Total amount mismatches
  const priceMismatches: any[] = [];

  for (const b of bookings) {
    if (!b.Room) continue;
    
    const checkIn = new Date(b.check_in).getTime();
    const checkOut = new Date(b.check_out).getTime();
    const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
    
    const pricePerNight = Number(b.Room.price_per_night || 0);
    const expectedBasePrice = pricePerNight * nights;
    
    const totalAmount = Number(b.total_amount || 0);
    
    if (totalAmount === expectedBasePrice) {
      priceMismatches.push({
        booking_id: b.id,
        room_id: b.room_id,
        nights,
        price_per_night: pricePerNight,
        total_amount: totalAmount,
        issue: 'Matches base price exactly (Service fee was skipped)'
      });
    } else if (totalAmount < expectedBasePrice) {
      priceMismatches.push({
        booking_id: b.id,
        room_id: b.room_id,
        nights,
        price_per_night: pricePerNight,
        total_amount: totalAmount,
        issue: 'Total amount is less than base price!'
      });
    }
  }

  console.log('\n=== TOTAL AMOUNT MISMATCHES ===');
  if (priceMismatches.length > 0) {
    console.log(`WARNING: Found ${priceMismatches.length} bookings with skipped fees or invalid totals!`);
    console.table(priceMismatches);
  } else {
    console.log('✅ No obvious pricing mismatches found.');
  }
}

runAudit();
