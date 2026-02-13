/**
 * Integration Test for Recurring Billing via M-Pesa STK Push
 * Run this manually to test the complete flow
 */

const axios = require('axios');
const { PrismaClient } = require('@prisma/client');

const BASE_URL = 'http://localhost:3001/api/v1'; // Adjust if different
const prisma = new PrismaClient();

async function runIntegrationTest() {
  console.log('🚀 Starting Recurring Billing Integration Test...\n');

  try {
    // 1. Check database schema
    console.log('1. 🗄️  Checking database schema...');
    const subscriptionPayments = await prisma.subscriptionPayment.findMany();
    console.log('   ✅ SubscriptionPayment table accessible');

    // 2. Check if plans exist
    const plans = await prisma.plan.findMany({ where: { is_active: true } });
    if (plans.length === 0) {
      console.log('   ⚠️  No active plans found. Run seed script first.');
    } else {
      console.log(`   ✅ Found ${plans.length} active plans`);
    }

    // 3. Test subscription creation (requires auth token)
    console.log('\n2. 📝 Testing subscription creation...');
    console.log('   Manual test required: Create subscription via API');
    console.log('   POST /api/v1/subscriptions/subscribe');
    console.log('   Body: { "plan_id": 1 }');

    // 4. Test M-Pesa STK Push (requires valid subscription)
    console.log('\n3. 💰 Testing M-Pesa STK Push...');
    console.log('   Manual test required: Trigger payment for subscription');
    console.log('   This will be tested via the background worker');

    // 5. Test callback handling
    console.log('\n4. 🔄 Testing payment callback...');
    console.log('   Manual test required: Simulate M-Pesa callback');
    console.log('   POST /api/v1/payments/mpesa/subscription-callback');

    // 6. Test background worker
    console.log('\n5. ⚙️  Testing background worker...');
    console.log('   Manual test required: Run worker and check logs');
    console.log('   The worker runs daily at midnight');

    console.log('\n✅ Integration test setup complete!');
    console.log('\n📋 Manual Testing Checklist:');
    console.log('   □ Create a test subscription');
    console.log('   □ Verify M-Pesa STK Push is triggered');
    console.log('   □ Simulate successful payment callback');
    console.log('   □ Check subscription status updates');
    console.log('   □ Test failed payment retry logic');
    console.log('   □ Verify notifications are sent');

  } catch (error) {
    console.error('❌ Integration test failed:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

// Run if called directly
if (require.main === module) {
  runIntegrationTest();
}

module.exports = { runIntegrationTest };
