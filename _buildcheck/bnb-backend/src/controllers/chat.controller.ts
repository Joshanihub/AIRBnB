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

    const receiverIdNum = parseInt(receiver_id);
    const user1_id = Math.min(sender_id, receiverIdNum);
    const user2_id = Math.max(sender_id, receiverIdNum);

    const conversation = await prisma.conversation.upsert({
      where: { user1_id_user2_id: { user1_id, user2_id } },
      update: { last_message_at: new Date() },
      create: { user1_id, user2_id }
    });

    const message = await prisma.message.create({
      data: {
        conversation_id: conversation.id,
        sender_id,
        receiver_id: receiverIdNum,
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
    const conversations = await prisma.conversation.findMany({
      where: {
        OR: [{ user1_id: userId }, { user2_id: userId }]
      },
      include: {
        User1: { select: { id: true, name: true, profile_picture_url: true, business_name: true } },
        User2: { select: { id: true, name: true, profile_picture_url: true, business_name: true } },
        Message: {
          orderBy: { created_at: 'desc' },
          take: 1
        }
      },
      orderBy: { last_message_at: 'desc' }
    });

    const formattedConversations = await Promise.all(
      conversations.map(async (conversation) => {
        const counterpart = conversation.user1_id === userId ? conversation.User2 : conversation.User1;
        const unreadCount = await prisma.message.count({
          where: {
            conversation_id: conversation.id,
            receiver_id: userId,
            is_read: false
          }
        });

        return {
          id: counterpart.id,
          conversation_id: conversation.id,
          name: counterpart.name || 'User',
          business_name: counterpart.business_name || null,
          profile_picture_url: counterpart.profile_picture_url || null,
          last_message: conversation.Message[0]?.content || '',
          last_message_at: conversation.last_message_at,
          unread_count: unreadCount
        };
      })
    );

    res.json(formattedConversations);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
