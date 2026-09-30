import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

dotenv.config()

const supabaseAdmin = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } }
)

const TEST_USERS = [
  {
    email: 'superadmin@hearth.ke',
    password: process.env.SUPER_ADMIN_PASSWORD || 'SuperAdmin@Kenya2026!',
    role: 'SUPER_ADMIN',
    full_name: 'System Super Admin',
  },
  {
    email: 'admin@hearth.ke',
    password: process.env.ADMIN_PASSWORD || 'Admin@Kenya2026!',
    role: 'ADMIN',
    full_name: 'Platform Admin',
  },
  {
    email: 'gatekeeper@hearth.ke',
    password: process.env.GATEKEEPER_PASSWORD || 'Gatekeeper@Kenya2026!',
    role: 'GATEKEEPER',
    full_name: 'Property Gatekeeper',
  },
  {
    email: 'host1@hearth.ke',
    password: process.env.HOST_PASSWORD || 'Host@Kenya2026!',
    role: 'HOST',
    full_name: 'Grace Wanjiku',
  },
  {
    email: 'host2@hearth.ke',
    password: process.env.HOST2_PASSWORD || 'Host2@Kenya2026!',
    role: 'HOST',
    full_name: 'David Ochieng',
  },
  {
    email: 'client1@hearth.ke',
    password: process.env.CLIENT_PASSWORD || 'Client@Kenya2026!',
    role: 'CLIENT',
    full_name: 'Brian Kamau',
  },
  {
    email: 'client2@hearth.ke',
    password: process.env.CLIENT2_PASSWORD || 'Client2@Kenya2026!',
    role: 'CLIENT',
    full_name: 'Amina Hassan',
  },
]

async function deleteExistingTestUser(email: string) {
  // First, delete from public.users and public.profiles to prevent unique constraint errors
  await supabaseAdmin.from('users').delete().eq('email', email)
  await supabaseAdmin.from('profiles').delete().eq('email', email)

  // Get the user from auth
  const { data: { users }, error } = await supabaseAdmin.auth.admin.listUsers()
  if (error) return

  const existing = users.find(u => u.email === email)
  if (!existing) return

  // Delete from auth (cascades to profiles if FK is set up)
  const { error: deleteError } = await supabaseAdmin.auth.admin.deleteUser(existing.id)
  if (deleteError) {
    console.error(`  ⚠️  Could not delete ${email} from auth: ${deleteError.message}`)
  } else {
    console.log(`  🗑️  Deleted existing from auth: ${email}`)
  }
}

async function createTestUser(user: typeof TEST_USERS[0]) {
  console.log(`\n📝 Creating: ${user.email} (${user.role})`)

  // Delete if exists (idempotent)
  await deleteExistingTestUser(user.email)

  // Create in Supabase Auth
  const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
    email: user.email,
    password: user.password,
    email_confirm: true, // Auto-confirm email
    user_metadata: {
      full_name: user.full_name,
      requested_role: user.role
    },
  })

  if (authError) {
    console.error(`  ❌ Auth creation failed:`, authError)
    return null
  }

  console.log(`  ✅ Auth created: ${authData.user.id}`)

  // Try to create profile in profiles table just in case it's used
  const { error: profileError } = await supabaseAdmin
    .from('profiles')
    .upsert({
      id: authData.user.id,
      email: user.email,
      full_name: user.full_name,
      role: user.role,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })

  if (profileError) {
    console.log(`  ℹ️  Profile table insertion skipped or failed: ${profileError.message}`)
  }

  // Create profile in users table (Main application relies on this)
  const { error: userError } = await supabaseAdmin
    .from('users')
    .upsert({
      supabase_auth_id: authData.user.id,
      email: user.email,
      name: user.full_name,
      role: user.role,
      auth_provider: 'EMAIL',
      is_active: true,
      is_verified: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }, { onConflict: 'supabase_auth_id' })
    
  if (userError) {
    console.log(`  ❌ User table insertion failed: ${userError.message}`)
  } else {
    console.log(`  ✅ User and Profile created with role: ${user.role}`)
  }

  return authData.user
}

async function seedTestRooms(hostId: string) {
  console.log('\n🏠 Seeding test rooms...')

  const rooms = [
    {
      host_id: hostId,
      title: 'Modern Studio in Westlands',
      description: 'A beautifully designed studio apartment in the heart of Westlands. Perfect for business travelers and digital nomads. Features fast WiFi, modern workspace, and a fully equipped kitchenette. Walking distance to shopping malls, restaurants, and public transport.',
      property_type: 'STUDIO',
      price_per_night: 3500,
      max_guests: 2,
      bedrooms: 0,
      bathrooms: 1,
      location_address: 'Westlands, Nairobi',
      location_city: 'Nairobi',
      location_lat: -1.2673,
      location_lng: 36.8076,
      status: 'PUBLISHED',
      amenities: ['wifi', 'air_conditioning', 'workspace', 'kitchen', 'parking'],
    },
    {
      host_id: hostId,
      title: 'Cozy 2-Bedroom Apartment in Kilimani',
      description: 'Spacious and well-furnished 2-bedroom apartment in the leafy Kilimani neighborhood. Ideal for families or groups. Features a full kitchen, living room with smart TV, and secure parking. Close to Adams Arcade and major supermarkets.',
      property_type: 'APARTMENT',
      price_per_night: 6500,
      max_guests: 4,
      bedrooms: 2,
      bathrooms: 1,
      location_address: 'Kilimani, Nairobi',
      location_city: 'Nairobi',
      location_lat: -1.2871,
      location_lng: 36.7863,
      status: 'PUBLISHED',
      amenities: ['wifi', 'kitchen', 'parking', 'tv', 'washing_machine'],
    },
    {
      host_id: hostId,
      title: 'Beachfront Villa in Nyali, Mombasa',
      description: 'Stunning 3-bedroom villa with direct beach access in Nyali. Wake up to ocean views, enjoy breakfast on your private terrace, and relax in the pool. Perfect for a luxury beach holiday. Includes house staff and airport pickup available.',
      property_type: 'VILLA',
      price_per_night: 15000,
      max_guests: 6,
      bedrooms: 3,
      bathrooms: 2,
      location_address: 'Nyali, Mombasa',
      location_city: 'Mombasa',
      location_lat: -4.0333,
      location_lng: 39.7167,
      status: 'PUBLISHED',
      amenities: ['wifi', 'pool', 'beach_access', 'kitchen', 'air_conditioning', 'parking', 'security'],
    },
    {
      host_id: hostId,
      title: 'Karen Garden Cottage (Draft)',
      description: 'Charming cottage set in a lush garden in Karen. Quiet retreat from the city hustle.',
      property_type: 'STUDIO',
      price_per_night: 4200,
      max_guests: 2,
      bedrooms: 1,
      bathrooms: 1,
      location_address: 'Karen, Nairobi',
      location_city: 'Nairobi',
      location_lat: -1.3524,
      location_lng: 36.7073,
      status: 'DRAFT', // Testing draft state
      amenities: ['wifi', 'garden', 'parking'],
    },
  ]

  for (const room of rooms) {
    const { data, error } = await supabaseAdmin
      .from('rooms')
      .insert(room)
      .select('id, title')
      .single()

    if (error) {
      console.error(`  ❌ Room failed: ${room.title} — ${error.message}`)
    } else {
      console.log(`  ✅ Room created: ${data.title} (${data.id})`)
    }
  }
}

async function main() {
  console.log('🌱 Hearth Test User Seeder')
  console.log('================================')
  console.log(`Supabase URL: ${process.env.SUPABASE_URL}`)
  console.log('')

  const createdUsers: Record<string, string> = {}

  for (const user of TEST_USERS) {
    const result = await createTestUser(user)
    if (result) {
      createdUsers[user.role] = result.id
    }
  }

  // Seed test rooms using host1's ID
  if (createdUsers['HOST']) {
    await seedTestRooms(createdUsers['HOST'])
  }

  console.log('\n================================')
  console.log('✅ Seeding complete!')
  console.log('')
  console.log('Test Credentials:')
  TEST_USERS.forEach(u => {
    console.log(`  ${u.role.padEnd(15)} ${u.email.padEnd(30)} ${u.password}`)
  })
  console.log('')
  console.log('⚠️  IMPORTANT: Run "npm run test:verify" to confirm all accounts work.')
  console.log('⚠️  Run "npm run test:cleanup" before go-live to delete these accounts.')
}

main().catch(console.error)
