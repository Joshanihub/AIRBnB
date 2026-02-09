import { Request, Response } from 'express';
import prisma from '../config/db.js';
import socketService from '../services/socket.service.js';

export const sendMessage = async (req: Request, res: Response) => {
  const { receiver_id, content, context_id } = req.body;
  const sender_id = (req as any).user.id;

  try {
    // 5️⃣ HUMAN-LEVEL COMMUNICATION: Multi-language support infrastructure
    // In a real app, we'd call a translation API here (e.g. Google Translate)
    const translation = {
        // Placeholder for auto-translation
        original_language: 'en',
    };

    const message = await prisma.message.create({
      data: {
        sender_id,
        receiver_id: parseInt(receiver_id),
        content,
        context_id: context_id ? String(context_id) : null,
        translation: translation as any,
      },
      include: {
        users_Message_sender_idTousers: { select: { id: true, name: true, profile_picture_url: true, trust_score: true } }
      }
    });

    // Emit via Socket.io for real-time delivery
    const io = socketService.getIO();
    if (io) {
      io.to(`user_${receiver_id}`).emit('new_message', message);
    }

    res.status(201).json(message);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getMessages = async (req: Request, res: Response) => {
  const { otherUserId } = req.params;
  const { context_id } = req.query;
  const userId = (req as any).user.id;

  try {
    const messages = await prisma.message.findMany({
      where: {
        OR: [
          { sender_id: userId, receiver_id: parseInt(otherUserId) },
          { sender_id: parseInt(otherUserId), receiver_id: userId }
        ],
        context_id: context_id ? String(context_id) : undefined
      },
      orderBy: { created_at: 'asc' },
      include: {
        users_Message_sender_idTousers: { select: { id: true, name: true, profile_picture_url: true } }
      }
    });

    // Mark messages as read
    await prisma.message.updateMany({
      where: {
        sender_id: parseInt(otherUserId),
        receiver_id: userId,
        is_read: false
      },
      data: { is_read: true }
    });

    res.json(messages);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getConversations = async (req: Request, res: Response) => {
  const userId = (req as any).user.id;

  try {
    // Advanced: Get unique conversations with last message and context
    const conversations = await prisma.$queryRaw`
      SELECT DISTINCT ON (LEAST(sender_id, receiver_id), GREATEST(sender_id, receiver_id))
        id, sender_id, receiver_id, content, context_id, created_at, is_read
      FROM "Message"
      WHERE sender_id = ${userId} OR receiver_id = ${userId}
      ORDER BY LEAST(sender_id, receiver_id), GREATEST(sender_id, receiver_id), created_at DESC
    `;

    res.json(conversations);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
