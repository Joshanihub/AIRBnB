import { PaymentStatus, PayoutStatus, Role } from '@prisma/client';
import prisma from '../config/db.js';
import { BasePaymentAdapter } from './payments/base.adapter.js';
import { MpesaAdapter } from './payments/mpesa.adapter.js';
import { StripeAdapter } from './payments/stripe.adapter.js';
import { PayPalAdapter } from './payments/paypal.adapter.js';
import { FlutterwaveAdapter } from './payments/flutterwave.adapter.js';
import { PaystackAdapter } from './payments/paystack.adapter.js';

type PaymentFilter = {
  status?: PaymentStatus;
  startDate?: Date;
  endDate?: Date;
  page?: number;
  limit?: number;
};

export class PaymentService {
  private adapters: Map<string, BasePaymentAdapter> = new Map();

  constructor() {
    this.adapters.set('mpesa', new MpesaAdapter());
    this.adapters.set('stripe', new StripeAdapter());
    this.adapters.set('paypal', new PayPalAdapter());
    this.adapters.set('flutterwave', new FlutterwaveAdapter());
    this.adapters.set('paystack', new PaystackAdapter());
  }

  getAdapter(provider: string): BasePaymentAdapter | null {
    return this.adapters.get(provider.toLowerCase()) || null;
  }

  getAvailableProviders(): string[] {
    return Array.from(this.adapters.keys());
  }

  async initiatePayment(bookingId: number, userId: string, phoneNumber: string) {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { Payment: true }
    });

    if (!booking) {
      throw new Error('Booking not found');
    }

    if (booking.user_id !== Number(userId)) {
      throw new Error('Forbidden');
    }

    const mpesa = this.getAdapter('mpesa');
    if (!mpesa) {
      throw new Error('M-Pesa adapter not available');
    }

    const result = await mpesa.createPayment({
      amount: booking.total_amount,
      currency: booking.currency,
      customerPhone: phoneNumber,
      description: `Booking ${booking.id}`,
      metadata: { bookingId: booking.id, userId }
    });

    if (!result.success || !result.transactionId) {
      throw new Error(result.error || 'Failed to initiate payment');
    }

    const payment = await prisma.payment.upsert({
      where: { booking_id: booking.id },
      update: {
        checkout_request_id: result.transactionId,
        status: PaymentStatus.pending
      },
      create: {
        booking_id: booking.id,
        amount: booking.total_amount,
        currency: booking.currency,
        status: PaymentStatus.pending,
        checkout_request_id: result.transactionId
      }
    });

    return { payment, providerResult: result };
  }

  async handleMpesaCallback(payload: any) {
    const callback = payload?.Body?.stkCallback;
    if (!callback?.CheckoutRequestID) {
      return;
    }

    const payment = await prisma.payment.findUnique({
      where: { checkout_request_id: callback.CheckoutRequestID }
    });

    if (!payment) {
      return;
    }

    if (callback.ResultCode === 0) {
      await prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: PaymentStatus.paid,
          paid_at: new Date()
        }
      });
    } else {
      await prisma.payment.update({
        where: { id: payment.id },
        data: { status: PaymentStatus.failed }
      });
    }
  }

  async getPayment(paymentId: string, userId: string, role: Role) {
    const payment = await prisma.payment.findUnique({
      where: { id: Number(paymentId) },
      include: {
        Booking: {
          include: {
            Room: true
          }
        }
      }
    });

    if (!payment) {
      throw new Error('Payment not found');
    }

    if (role === Role.SUPER_ADMIN) {
      return payment;
    }

    if (role === Role.CLIENT && payment.Booking?.user_id !== Number(userId)) {
      throw new Error('Forbidden');
    }

    if (role === Role.HOST && payment.Booking?.Room?.owner_id !== Number(userId)) {
      throw new Error('Forbidden');
    }

    return payment;
  }

  async getUserPayments(userId: string, filter: PaymentFilter = {}) {
    const page = filter.page || 1;
    const limit = filter.limit || 20;
    const skip = (page - 1) * limit;

    const where: any = {
      Booking: { user_id: Number(userId) }
    };

    if (filter.status) {
      where.status = filter.status;
    }

    const [payments, total] = await Promise.all([
      prisma.payment.findMany({
        where,
        include: { Booking: true },
        orderBy: { created_at: 'desc' },
        skip,
        take: limit
      }),
      prisma.payment.count({ where })
    ]);

    return {
      payments,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  async getHostPayments(hostId: string, filter: PaymentFilter = {}) {
    const page = filter.page || 1;
    const limit = filter.limit || 20;
    const skip = (page - 1) * limit;

    const where: any = {
      Booking: {
        Room: {
          owner_id: Number(hostId)
        }
      }
    };

    if (filter.status) {
      where.status = filter.status;
    }

    if (filter.startDate || filter.endDate) {
      where.created_at = {};
      if (filter.startDate) where.created_at.gte = filter.startDate;
      if (filter.endDate) where.created_at.lte = filter.endDate;
    }

    const [payments, total, earnings] = await Promise.all([
      prisma.payment.findMany({
        where,
        include: { Booking: true },
        orderBy: { created_at: 'desc' },
        skip,
        take: limit
      }),
      prisma.payment.count({ where }),
      prisma.payment.aggregate({
        where: { ...where, status: PaymentStatus.paid },
        _sum: { amount: true }
      })
    ]);

    return {
      payments,
      totalEarnings: earnings._sum.amount || 0,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  async initiateRefund(paymentId: string, _adminId: string, _reason: string, amount?: number) {
    const payment = await prisma.payment.findUnique({
      where: { id: Number(paymentId) }
    });

    if (!payment) {
      throw new Error('Payment not found');
    }

    if (payment.status !== PaymentStatus.paid) {
      throw new Error('Only paid transactions can be refunded');
    }

    const finalStatus =
      amount && amount < payment.amount ? PaymentStatus.partially_refunded : PaymentStatus.refunded;

    return prisma.payment.update({
      where: { id: payment.id },
      data: { status: finalStatus }
    });
  }

  async initiatePayout(input: {
    userId: number;
    actorRole: Role;
    amount: number;
    currency?: string;
    provider?: string;
    recipient?: string;
    idempotencyKey?: string;
    description?: string;
  }) {
    if (input.amount <= 0) {
      throw new Error('Invalid payout amount');
    }

    const user = await prisma.user.findUnique({ where: { id: input.userId } });
    if (!user) {
      throw new Error('User not found');
    }

    const provider = (input.provider || user.payout_preference || 'mpesa').toLowerCase();
    const adapter = this.getAdapter(provider);
    if (!adapter) {
      throw new Error(`Unsupported payout provider: ${provider}`);
    }

    const recipient = input.recipient || user.business_phone || user.phone || user.email || '';
    if (!recipient) {
      throw new Error('No payout recipient configured for this user');
    }

    if (input.idempotencyKey) {
      const existing = await prisma.payout.findUnique({
        where: { idempotency_key: input.idempotencyKey }
      });
      if (existing) {
        return existing;
      }
    }

    const result = await adapter.createPayout({
      amount: input.amount,
      currency: input.currency || user.preferred_currency || 'USD',
      recipient,
      description: input.description || `Host payout for user ${input.userId}`,
      metadata: {
        userId: input.userId,
        initiatedByRole: input.actorRole
      }
    });

    const status: PayoutStatus = result.success
      ? result.status === 'paid'
        ? PayoutStatus.paid
        : PayoutStatus.pending
      : PayoutStatus.failed;

    return prisma.payout.create({
      data: {
        user_id: input.userId,
        provider,
        provider_payout_id: result.payoutId,
        amount: input.amount,
        currency: input.currency || user.preferred_currency || 'USD',
        status,
        idempotency_key: input.idempotencyKey || null,
        raw_payload: result.rawResponse || (result.error ? { error: result.error } : null),
        paid_at: result.status === 'paid' ? new Date() : null
      }
    });
  }

  async getPayoutStatus(payoutId: number, actor: { userId: number; role: Role }) {
    const payout = await prisma.payout.findUnique({
      where: { id: payoutId }
    });

    if (!payout) {
      throw new Error('Payout not found');
    }

    if (actor.role !== Role.SUPER_ADMIN && payout.user_id !== actor.userId) {
      throw new Error('Forbidden');
    }

    if (!payout.provider_payout_id) {
      return payout;
    }

    const adapter = this.getAdapter(payout.provider);
    if (!adapter) {
      return payout;
    }

    const confirmed = await adapter.confirmPayment(payout.provider_payout_id);
    if (!confirmed.success) {
      return payout;
    }

    const updatedStatus: PayoutStatus =
      confirmed.status === 'paid' ? PayoutStatus.paid : confirmed.status === 'failed' ? PayoutStatus.failed : PayoutStatus.pending;

    return prisma.payout.update({
      where: { id: payout.id },
      data: {
        status: updatedStatus,
        paid_at: updatedStatus === PayoutStatus.paid ? new Date() : payout.paid_at
      }
    });
  }

  async getPayouts(actor: { userId: number; role: Role }, page = 1, limit = 20) {
    const skip = Math.max(0, (page - 1) * limit);
    const where = actor.role === Role.SUPER_ADMIN ? {} : { user_id: actor.userId };

    const [items, total] = await Promise.all([
      prisma.payout.findMany({
        where,
        orderBy: { created_at: 'desc' },
        skip,
        take: limit
      }),
      prisma.payout.count({ where })
    ]);

    return {
      payouts: items,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }
}

const paymentService = new PaymentService();
export default paymentService;
