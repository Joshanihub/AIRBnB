import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import prisma from '../config/db.js';

export const getMyNotifications = async (req: Request, res: Response) => {
  const user_id = (req as any).user.id;
  try {
    const notifications = await prisma.notification.findMany({
      where: { user_id },
      orderBy: { created_at: 'desc' },
      take: 50
    });
    res.json(notifications);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const markAsRead = async (req: Request, res: Response) => {
  const { id } = req.params;
  const user_id = (req as any).user.id;
  try {
    const notification = await prisma.notification.updateMany({
      where: { id: parseInt(id), user_id },
      data: { is_read: true }
    });
    res.json({ message: "Marked as read" });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const markAllAsRead = async (req: Request, res: Response) => {
  const user_id = (req as any).user.id;
  try {
    await prisma.notification.updateMany({
      where: { user_id, is_read: false },
      data: { is_read: true }
    });
    res.json({ message: "All notifications marked as read" });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
