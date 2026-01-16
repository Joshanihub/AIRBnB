import { Request, Response } from 'express';
import { PrismaClient, Role } from '@prisma/client';
import logger from '../utils/logger';

const prisma = new PrismaClient();

/**
 * Get all clients with summary stats
 */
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

/**
 * Get detailed client history (for "View History" button)
 */
export const getClientDetail = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const client = await prisma.user.findUnique({
      where: { id: parseInt(id) },
      include: {
        bookings: {
          include: { room: true },
          orderBy: { created_at: 'desc' }
        },
        referrals_made: true,
        subscriptions: true,
      }
    });

    if (!client || client.role !== Role.client) {
      return res.status(404).json({ message: 'Client not found' });
    }

    res.json(client);
  } catch (error: any) {
    logger.error(`Get Client Detail Error: ${error.message}`);
    res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * Admin creates a new client
 */
export const createClient = async (req: Request, res: Response) => {
  try {
    const { name, email, phone, password } = req.body;
    // In real-world, we'd trigger an invite email instead of just setting a password
    const user = await prisma.user.create({
      data: {
        name,
        email,
        phone,
        password_hash: 'ADMIN_INVITED', // Placeholder
        role: Role.client
      }
    });
    res.status(201).json(user);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};
