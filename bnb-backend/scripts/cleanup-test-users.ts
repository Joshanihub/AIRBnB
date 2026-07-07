import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

dotenv.config()

const supabaseAdmin = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } }
)

const TEST_EMAILS = [
  'superadmin@hearth.ke',
  'admin@hearth.ke',
  'gatekeeper@hearth.ke',
  'host1@hearth.ke',
  'host2@hearth.ke',
  'client1@hearth.ke',
  'client2@hearth.ke',
  // Legacy test accounts
  'admin@hearth.ke',
  'staff@hearth.ke',
  'gate@hearth.ke',
  'host@hearth.ke',
  'host2@hearth.ke',
  'client@hearth.ke',
  'client2@hearth.ke',
  // Very old test accounts
  'client.test@bnb.app',
  'host.test@bnb.app',
  'admin.test@bnb.app',
  'staff.test@bnb.app',
  'gatekeeper.test@bnb.app',
  'superadmin.test@bnb.app',
]

async function main() {
  console.log('🗑️  Hearth Test Account Cleanup')
  console.log('================================')
  console.log('This will permanently delete all test accounts and their data.')
  console.log('')

  // Safety check
  const safetyKey = process.env.CONFIRM_CLEANUP
  if (safetyKey !== 'DELETE_ALL_TEST_DATA') {
    console.error('❌ Safety check failed!')
    console.error('')
    console.error('To confirm you want to delete test data, run:')
    console.error('  CONFIRM_CLEANUP=DELETE_ALL_TEST_DATA npm run test:cleanup')
    console.error('')
    console.error('⚠️  This action is IRREVERSIBLE. Make sure you have backed up any data you need.')
    process.exit(1)
  }

  // Get all users from auth
  const { data: { users }, error: listError } = await supabaseAdmin.auth.admin.listUsers()
  if (listError) {
    console.error('Failed to list users:', listError.message)
    process.exit(1)
  }

  const testUsers = users.filter(u => 
    u.email && (u.email.endsWith('@hearth.ke') || u.email.endsWith('@bnb.app'))
  )
  console.log(`Found ${testUsers.length} test accounts to delete.`)
  console.log('')

  for (const user of testUsers) {
    console.log(`Deleting: ${user.email}`)

    // Delete related data first (rooms, bookings, etc.)
    const { data: rooms } = await supabaseAdmin
      .from('rooms')
      .delete()
      .eq('host_id', user.id)
      .select('id')

    if (rooms?.length) {
      console.log(`  - Deleted ${rooms.length} rooms`)
    }

    const { data: bookings } = await supabaseAdmin
      .from('bookings')
      .delete()
      .eq('guest_id', user.id)
      .select('id')

    if (bookings?.length) {
      console.log(`  - Deleted ${bookings.length} bookings`)
    }

    await supabaseAdmin.from('messages').delete().eq('sender_id', user.id)
    await supabaseAdmin.from('reviews').delete().eq('reviewer_id', user.id)
    await supabaseAdmin.from('notifications').delete().eq('user_id', user.id)
    await supabaseAdmin.from('profiles').delete().eq('id', user.id)
    await supabaseAdmin.from('users').delete().eq('id', user.id)

    // Delete from Auth (must be last)
    const { error: deleteError } = await supabaseAdmin.auth.admin.deleteUser(user.id)

    if (deleteError) {
      console.error(`  ❌ Failed to delete auth user: ${deleteError.message}`)
    } else {
      console.log(`  ✅ Deleted: ${user.email}`)
    }
  }

  console.log('')
  console.log('================================')
  console.log('✅ Cleanup complete!')
  console.log('')
  console.log('Next steps:')
  console.log('1. Create your real super admin account in Supabase Dashboard')
  console.log('   → Authentication → Users → Invite User')
  console.log('   → Then set role to SUPER_ADMIN in profiles table')
  console.log('')
  console.log('2. Create your real gatekeeper account the same way')
  console.log('')
  console.log('3. Your first real host and client accounts will be created when')
  console.log('   real users sign up through the app.')
}

main().catch(err => {
  console.error('Fatal error:', err)
  process.exit(1)
})
