/**
 * API-level E2E tests for core platform flows.
 * Requires a running backend server on BASE_URL and seeded dev data.
 * Run: npx tsx e2e/api-core-flows.spec.ts
 */

const BASE_URL = process.env.API_URL || 'http://localhost:5000/api/v1';

// Dev seed credentials
const CLIENT_CREDS = { email: 'client.dev@bnb.app', password: 'Client@12345' };
const HOST_CREDS = { email: 'host.dev@bnb.app', password: 'Host@12345' };
const ADMIN_CREDS = { email: 'admin@bnb.app', password: 'Admin@12345' };

let clientToken = '';
let hostToken = '';
let adminToken = '';
let clientId = 0;
let hostId = 0;

// ─── Helpers ──────────────────────────────────────────────────────────────────

async function api(method: string, path: string, body?: any, token?: string) {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  let data: any;
  try { data = JSON.parse(text); } catch { data = text; }
  return { status: res.status, data };
}

function assert(condition: boolean, message: string) {
  if (!condition) {
    console.error(`  ✗ FAIL: ${message}`);
    process.exitCode = 1;
  } else {
    console.log(`  ✓ ${message}`);
  }
}

let passed = 0;
let failed = 0;

function check(condition: boolean, message: string) {
  if (!condition) {
    console.error(`  ✗ FAIL: ${message}`);
    failed++;
  } else {
    console.log(`  ✓ ${message}`);
    passed++;
  }
}

// ─── Test Suites ──────────────────────────────────────────────────────────────

async function testAuth() {
  console.log('\n═══ AUTH FLOW ═══');

  // Client login
  const clientLogin = await api('POST', '/auth/login', CLIENT_CREDS);
  check(clientLogin.status === 200, `Client login returns 200 (got ${clientLogin.status})`);
  check(!!clientLogin.data?.token, 'Client login returns token');
  clientToken = clientLogin.data?.token || '';
  clientId = clientLogin.data?.user?.id || 0;

  // Host login
  const hostLogin = await api('POST', '/auth/login', HOST_CREDS);
  check(hostLogin.status === 200, `Host login returns 200 (got ${hostLogin.status})`);
  check(!!hostLogin.data?.token, 'Host login returns token');
  hostToken = hostLogin.data?.token || '';
  hostId = hostLogin.data?.user?.id || 0;

  // Admin login
  const adminLogin = await api('POST', '/auth/login', ADMIN_CREDS);
  check(adminLogin.status === 200, `Admin login returns 200 (got ${adminLogin.status})`);
  adminToken = adminLogin.data?.token || '';

  // Protected route without token
  const noAuth = await api('GET', '/auth/me');
  check(noAuth.status === 401, `Protected route without token returns 401 (got ${noAuth.status})`);

  // Protected route with token
  const me = await api('GET', '/auth/me', undefined, clientToken);
  check(me.status === 200, `GET /auth/me with token returns 200 (got ${me.status})`);
  check(me.data?.user?.email === CLIENT_CREDS.email, 'Returns correct user email');
}

async function testRooms() {
  console.log('\n═══ ROOMS / SEARCH ═══');

  // Public rooms listing
  const rooms = await api('GET', '/rooms');
  check(rooms.status === 200, `GET /rooms returns 200 (got ${rooms.status})`);
  check(Array.isArray(rooms.data?.rooms || rooms.data), 'Returns array of rooms');

  // Featured rooms
  const featured = await api('GET', '/rooms/featured');
  check(featured.status === 200, `GET /rooms/featured returns 200 (got ${featured.status})`);

  // Search rooms
  const search = await api('GET', '/search/rooms?query=nairobi');
  check(search.status === 200, `GET /search/rooms returns 200 (got ${search.status})`);
}

async function testChat() {
  console.log('\n═══ CHAT / MESSAGING ═══');

  // Get conversations
  const convos = await api('GET', '/chat/conversations', undefined, clientToken);
  check(convos.status === 200, `GET /chat/conversations returns 200 (got ${convos.status})`);
  check(Array.isArray(convos.data), 'Returns array of conversations');

  // Send a message to host
  if (hostId) {
    const send = await api('POST', '/chat/send', {
      receiver_id: hostId,
      content: `E2E test message ${Date.now()}`
    }, clientToken);
    check(send.status === 200 || send.status === 201, `POST /chat/send returns 2xx (got ${send.status})`);

    // Fetch messages with host
    const msgs = await api('GET', `/chat/${hostId}`, undefined, clientToken);
    check(msgs.status === 200, `GET /chat/:userId returns 200 (got ${msgs.status})`);
    check(Array.isArray(msgs.data), 'Returns array of messages');
    check(msgs.data.length > 0, 'Has at least one message');
  }

  // Search users
  const searchUsers = await api('GET', '/chat/search-users?query=host', undefined, clientToken);
  check(searchUsers.status === 200, `GET /chat/search-users returns 200 (got ${searchUsers.status})`);
}

async function testNotifications() {
  console.log('\n═══ NOTIFICATIONS ═══');

  // Get notifications
  const notifs = await api('GET', '/notifications', undefined, clientToken);
  check(notifs.status === 200, `GET /notifications returns 200 (got ${notifs.status})`);
  check(Array.isArray(notifs.data), 'Returns array of notifications');

  // Mark all as read
  const markAll = await api('PUT', '/notifications/read-all', {}, clientToken);
  check(markAll.status === 200, `PUT /notifications/read-all returns 200 (got ${markAll.status})`);

  // Verify all are read
  const after = await api('GET', '/notifications', undefined, clientToken);
  const unread = (after.data || []).filter((n: any) => !n.is_read);
  check(unread.length === 0, `All notifications marked as read (${unread.length} unread)`);
}

async function testReviews() {
  console.log('\n═══ REVIEWS ═══');

  // Get my reviews
  const myReviews = await api('GET', '/reviews/my-reviews', undefined, clientToken);
  check(myReviews.status === 200, `GET /reviews/my-reviews returns 200 (got ${myReviews.status})`);
}

async function testSubscriptions() {
  console.log('\n═══ SUBSCRIPTIONS ═══');

  // Get plans (public-ish, needs auth)
  const plans = await api('GET', '/subscriptions/plans', undefined, hostToken);
  check(plans.status === 200, `GET /subscriptions/plans returns 200 (got ${plans.status})`);
  check(Array.isArray(plans.data), 'Returns array of plans');
  check(plans.data.length > 0, 'Has at least one plan');

  // Get my subscription
  const mySub = await api('GET', '/subscriptions/me', undefined, hostToken);
  // 200 if has subscription, 404 if not — both are valid
  check(mySub.status === 200 || mySub.status === 404, `GET /subscriptions/me returns 200 or 404 (got ${mySub.status})`);

  if (mySub.status === 200) {
    check(!!mySub.data?.Plan, 'Subscription includes Plan details');
    check(!!mySub.data?.current_period_start, 'Subscription includes current_period_start');
    check(!!mySub.data?.current_period_end, 'Subscription includes current_period_end');
    check(mySub.data?.usage !== undefined, 'Subscription includes usage stats');
  }

  // Get usage stats
  const usage = await api('GET', '/subscriptions/usage', undefined, hostToken);
  check(usage.status === 200 || usage.status === 404, `GET /subscriptions/usage returns 200 or 404 (got ${usage.status})`);

  // Get subscription history
  const history = await api('GET', '/subscriptions/history', undefined, hostToken);
  check(history.status === 200, `GET /subscriptions/history returns 200 (got ${history.status})`);
}

async function testBookings() {
  console.log('\n═══ BOOKINGS ═══');

  // Get my bookings as client
  const bookings = await api('GET', '/bookings/my', undefined, clientToken);
  check(bookings.status === 200, `GET /bookings/my returns 200 (got ${bookings.status})`);
}

async function testProfile() {
  console.log('\n═══ PROFILE ═══');

  // Get profile
  const profile = await api('GET', '/auth/me', undefined, clientToken);
  check(profile.status === 200, `GET /auth/me returns 200 (got ${profile.status})`);
  check(!!profile.data?.user?.name, 'Profile includes user name');
  check(!!profile.data?.user?.email, 'Profile includes user email');
}

async function testSaved() {
  console.log('\n═══ SAVED ROOMS ═══');

  // Get saved rooms
  const saved = await api('GET', '/rooms/saved', undefined, clientToken);
  check(saved.status === 200, `GET /rooms/saved returns 200 (got ${saved.status})`);
}

async function testHealth() {
  console.log('\n═══ HEALTH CHECK ═══');

  const health = await fetch(`${BASE_URL.replace('/api/v1', '')}/health`);
  const data = await health.json();
  check(health.status === 200, `GET /health returns 200 (got ${health.status})`);
  check(data.status === 'UP', `Health status is UP (got ${data.status})`);
}

// ─── Runner ───────────────────────────────────────────────────────────────────

async function main() {
  console.log('╔══════════════════════════════════════════════╗');
  console.log('║   BNB Platform — API E2E Test Suite         ║');
  console.log(`║   Target: ${BASE_URL}  ║`);
  console.log('╚══════════════════════════════════════════════╝');

  try {
    await testHealth();
    await testAuth();
    await testRooms();
    await testChat();
    await testNotifications();
    await testReviews();
    await testSubscriptions();
    await testBookings();
    await testProfile();
    await testSaved();
  } catch (error: any) {
    console.error(`\n💥 Fatal error: ${error.message}`);
    failed++;
  }

  console.log('\n══════════════════════════════════════════════');
  console.log(`  Results: ${passed} passed, ${failed} failed, ${passed + failed} total`);
  console.log('══════════════════════════════════════════════');

  if (failed > 0) process.exitCode = 1;
}

main();
