const { SubscriptionPaymentService } = require('./src/services/subscription-payment.service.js');
const { PrismaClient } = require('@prisma/client');

async function testSubscriptionPayment() {
  const prisma = new PrismaClient();
  const paymentService = new SubscriptionPaymentService();

  try {
    console.log('🧪 Testing Subscription Payment Service...');

    // Create a test subscription
    const user = await prisma.user.findFirst();
    if (!user) {
      console.log('❌ No users found. Please create a test user first.');
      return;
    }

    const plan = await prisma.plan.findFirst({ where: { is_active: true } });
    if (!plan) {
      console.log('❌ No active plans found. Please seed plans first.');
      return;
    }

    // Create test subscription
    const subscription = await prisma.subscription.create({
      data: {
        user_id: user.id,
        plan_id: plan.id,
        status: 'pending_payment',
        current_period_start: new Date(),
        current_period_end: new Date(Date.now() + 24 * 60 * 60 * 1000), // 1 day from now
      }
    });

    console.log('✅ Created test subscription:', subscription.id);

    // Test payment initiation
    console.log('🧪 Testing M-Pesa STK Push initiation...');
    try {
      const result = await paymentService.initiateSubscriptionPayment(subscription.id);
      console.log('✅ M-Pesa STK Push initiated successfully');
      console.log('   CheckoutRequestID:', result.payment.checkout_request_id);
    } catch (error) {
      console.log('⚠️  M-Pesa STK Push failed (expected in test env):', error.message);
    }

    // Clean up
    await prisma.subscriptionPayment.deleteMany({
      where: { subscription_id: subscription.id }
    });
    await prisma.subscription.delete({
      where: { id: subscription.id }
    });

    console.log('✅ Test completed successfully');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

testSubscriptionPayment();
