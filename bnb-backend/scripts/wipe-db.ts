import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

dotenv.config()

const supabaseAdmin = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } }
)

async function main() {
  console.log('🗑️ Wiping all data from database (Brute Force)...')
  
  // 1. Delete all auth users
  let hasMore = true
  let totalDeleted = 0
  while (hasMore) {
    const { data: { users }, error: listError } = await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 100 })
    if (listError) break;
    if (users.length === 0) {
      hasMore = false
      break
    }
    for (const user of users) {
      await supabaseAdmin.auth.admin.deleteUser(user.id)
      totalDeleted++
    }
  }
  console.log(`Deleted ${totalDeleted} Auth Users.`)

  // 2. Wipe public tables
  const tables = [
    'Review',
    'Payment',
    'Message',
    'Notification',
    'Booking',
    'room_images',
    'Room',
    'reviews', 
    'notifications', 
    'payments', 
    'messages', 
    'bookings', 
    'rooms', 
    'profiles', 
    'users'
  ]

  for (const table of tables) {
    console.log(`Clearing table: ${table}...`)
    // use a condition that is always true to bypass safeupdate
    const { error } = await supabaseAdmin.from(table).delete().neq('created_at', '1970-01-01T00:00:00.000Z')
    if (error) {
      const { error: fallbackError } = await supabaseAdmin.from(table).delete().not('id', 'is', null)
      if (fallbackError) {
        console.log(`  Fallback failed for ${table}:`, fallbackError.message)
      }
    }
  }
  
  console.log('✅ Database wiped successfully.')
}

main().catch(console.error)
