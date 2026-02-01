import { Request, Response } from 'express';
import { PrismaClient, Role } from '@prisma/client';
import logger from '../utils/logger';
import * as bcrypt from 'bcrypt';
import prisma from '../config/db';

export const getClients = async (req: Request, res: Response) => {
  try {
    const clients = await prisma.user.findMany({
      where: { role: Role.client },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        created_at: true,
        _count: { select: { bookings: true } },
      },
      orderBy: { created_at: 'desc' }
    });
    res.json(clients);
  } catch (error: any) {
    logger.error(`Get Clients Error: ${error.message}`);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const createClient = async (req: Request, res: Response) => {
  const { name, email, phone } = req.body;
  try {
    // Deduplication logic as requested
    const existing = await prisma.user.findFirst({
      where: { OR: [{ email }, { phone }] }
    });

    if (existing) {
      return res.status(200).json({
        message: "Client already registered. Record linked successfully.",
        user: existing,
        duplicate: true
      });
    }

    const user = await prisma.user.create({
      data: {
        name,
        email,
        phone,
        password_hash: 'INVITED_BY_ADMIN',
        role: Role.client
      }
    });
    res.status(201).json(user);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const verifyAdminAccess = async (req: Request, res: Response) => {
  const { password } = req.body;
  const user_id = (req as any).user.id;

  try {
    const user = await prisma.user.findUnique({ where: { id: user_id } });
    if (!user || !user.password_hash) return res.status(401).json({ message: "Unauthorized" });

    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) return res.status(401).json({ message: "Invalid credentials" });

    // Generate a short-lived access token for sensitive operations
    res.json({ success: true, access_token: "SENSITIVE_ACCESS_GRANTED_" + Date.now() });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getDashboardStats = async (req: Request, res: Response) => {
  try {
    const revenue = await prisma.payment.aggregate({
      where: { status: 'paid' },
      _sum: { amount: true }
    });
    const bookings = await prisma.booking.count();
    const clients = await prisma.user.count({ where: { role: 'client' } });
    const expenses = await prisma.expense.aggregate({
      _sum: { amount: true }
    });

    // Get monthly data for charts
    const currentMonth = new Date();
    const last6Months = Array.from({ length: 6 }, (_, i) => {
      const date = new Date(currentMonth);
      date.setMonth(date.getMonth() - i);
      return date;
    }).reverse();

    const revenueExpensesData = await Promise.all(
      last6Months.map(async (month) => {
        const start = new Date(month.getFullYear(), month.getMonth(), 1);
        const end = new Date(month.getFullYear(), month.getMonth() + 1, 0);

        const rev = await prisma.payment.aggregate({
          where: {
            status: 'paid',
            paid_at: { gte: start, lte: end }
          },
          _sum: { amount: true }
        });

        const exp = await prisma.expense.aggregate({
          where: {
            created_at: { gte: start, lte: end }
          },
          _sum: { amount: true }
        });

        return {
          name: month.toLocaleString('default', { month: 'short' }),
          revenue: rev._sum.amount || 0,
          expenses: exp._sum.amount || 0
        };
      })
    );

    const bookingsTrendData = await Promise.all(
      last6Months.map(async (month) => {
        const start = new Date(month.getFullYear(), month.getMonth(), 1);
        const end = new Date(month.getFullYear(), month.getMonth() + 1, 0);

        const count = await prisma.booking.count({
          where: {
            created_at: { gte: start, lte: end }
          }
        });

        return {
          name: month.toLocaleString('default', { month: 'short' }),
          bookings: count
        };
      })
    );

    res.json({
      monthlyRevenue: revenue._sum.amount || 0,
      monthlyExpenses: expenses._sum.amount || 0,
      profit: (revenue._sum.amount || 0) - (expenses._sum.amount || 0),
      clientsThisMonth: clients,
      bookingsTotal: bookings,
      revenueExpensesData,
      bookingsTrendData
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const resetDemoData = async (req: Request, res: Response) => {
  try {
    // Only allow in development or with special header
    if (process.env.NODE_ENV === 'production' && !req.headers['x-admin-reset']) {
      return res.status(403).json({ message: 'Reset not allowed in production' });
    }

    await prisma.$transaction(async (tx) => {
      // Clear demo/test data
      await tx.booking.deleteMany({ where: { test_session_id: { not: null } } });
      await tx.payment.deleteMany({ where: { test_session_id: { not: null } } });
      await tx.notification.deleteMany({ where: { test_session_id: { not: null } } });
      await tx.review.deleteMany({ where: { test_session_id: { not: null } } });
      await tx.expense.deleteMany({ where: { test_session_id: { not: null } } });
      // Keep users, rooms, etc. intact
    });

    res.json({ message: 'Demo data reset successfully' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
