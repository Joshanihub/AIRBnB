import { Request, Response } from 'express';
import prisma from '../config/db';
import socketService from '../services/socket.service';

export const sendMessage = async (req: Request, res: Response) => {
  const { receiver_id, content } = req.body;
  const sender_id = (req as any).user.id;

  try {
    const message = await prisma.message.create({
      data: {
        sender_id,
        receiver_id: parseInt(receiver_id),
        content,
      },
      include: {
        sender: { select: { name: true, profile_picture_url: true } }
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
  const userId = (req as any).user.id;

  try {
    const messages = await prisma.message.findMany({
      where: {
        OR: [
          { sender_id: userId, receiver_id: parseInt(otherUserId) },
          { sender_id: parseInt(otherUserId), receiver_id: userId }
        ]
      },
      orderBy: { created_at: 'asc' },
      include: {
        sender: { select: { id: true, name: true, profile_picture_url: true } }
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
    // Get unique users the current user has chatted with
    const sent = await prisma.message.findMany({
      where: { sender_id: userId },
      select: { receiver: true },
      distinct: ['receiver_id']
    });

    const received = await prisma.message.findMany({
      where: { receiver_id: userId },
      select: { sender: true },
      distinct: ['sender_id']
    });

    const contacts = new Map();
    [...sent.map(s => s.receiver), ...received.map(r => r.sender)].forEach(user => {
      if (user.id !== userId) contacts.set(user.id, user);
    });

    res.json(Array.from(contacts.values()));
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
