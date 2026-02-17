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

export const getPropertyRecommendations = async (req: Request, res: Response) => {
  const { limit = 8, category, price_range } = req.query;
  const currentUserId = (req as any).user.id;

  try {
    const limitNum = Math.min(parseInt(limit as string) || 8, 20);
    
    // Fair rotation algorithm using modulo on current timestamp and user ID
    const rotationSeed = Math.floor(Date.now() / (1000 * 60 * 60)) + currentUserId; // Hourly rotation + user-specific
    
    const whereClause: any = {
      is_active: true,
      is_published: true,
      owner_id: { not: currentUserId } // Don't recommend user's own properties
    };

    // Apply filters if provided
    if (category && typeof category === 'string') {
      whereClause.experience_tags = {
        hasSome: [category.toLowerCase()]
      };
    }

    if (price_range && typeof price_range === 'string') {
      const [min, max] = price_range.split('-').map(Number);
      if (!isNaN(min) && !isNaN(max)) {
        whereClause.price_per_night = {
          gte: min,
          lte: max
        };
      }
    }

    // Get total count for fair rotation
    const totalCount = await prisma.room.count({ where: whereClause });
    
    if (totalCount === 0) {
      return res.json([]);
    }

    // Calculate offset for fair rotation
    const offset = rotationSeed % totalCount;

    const properties = await prisma.room.findMany({
      where: whereClause,
      select: {
        id: true,
        owner_id: true,
        name: true,
        description: true,
        address: true,
        price_per_night: true,
        currency: true,
        capacity: true,
        experience_tags: true,
        avg_rating: true,
        review_count: true,
        is_spotlight: true,
        users: {
          select: {
            id: true,
            name: true,
            profile_picture_url: true,
            is_superhost: true,
            trust_score: true
          }
        }
      },
      orderBy: [
        { is_spotlight: 'desc' },
        { avg_rating: 'desc' },
        { review_count: 'desc' }
      ],
      skip: offset,
      take: limitNum
    });

    // Add diversity by ensuring we don't get all properties from same owner
    const diversifiedProperties = [];
    const usedOwners = new Set();
    
    for (const property of properties) {
      if (!usedOwners.has(property.owner_id) || diversifiedProperties.length < limitNum / 2) {
        diversifiedProperties.push(property);
        usedOwners.add(property.owner_id);
      }
    }

    // If we need more properties to reach the limit, fetch more
    if (diversifiedProperties.length < limitNum) {
      const additionalProperties = await prisma.room.findMany({
        where: {
          ...whereClause,
          owner_id: { notIn: Array.from(usedOwners), not: currentUserId }
        },
        select: {
          id: true,
          owner_id: true,
          name: true,
          description: true,
          address: true,
          price_per_night: true,
          currency: true,
          capacity: true,
          experience_tags: true,
          avg_rating: true,
          review_count: true,
          is_spotlight: true,
          users: {
            select: {
              id: true,
              name: true,
              profile_picture_url: true,
              is_superhost: true,
              trust_score: true
            }
          }
        },
        orderBy: [
          { is_spotlight: 'desc' },
          { avg_rating: 'desc' },
          { review_count: 'desc' }
        ],
        take: limitNum - diversifiedProperties.length
      });
      
      diversifiedProperties.push(...additionalProperties);
    }

    res.json(diversifiedProperties.slice(0, limitNum));
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const searchUsers = async (req: Request, res: Response) => {
  const { query } = req.query;
  const currentUserId = (req as any).user.id;

  try {
    if (!query || typeof query !== 'string' || query.length < 2) {
      return res.json([]);
    }

    const users = await prisma.user.findMany({
      where: {
        AND: [
          { id: { not: currentUserId } },
          { is_active: true },
          {
            OR: [
              { name: { contains: query, mode: 'insensitive' } },
              { business_name: { contains: query, mode: 'insensitive' } },
              { email: { contains: query, mode: 'insensitive' } }
            ]
          }
        ]
      },
      select: {
        id: true,
        name: true,
        business_name: true,
        profile_picture_url: true,
        role: true,
        is_superhost: true,
        trust_score: true,
        Room: {
          where: { is_active: true },
          select: { id: true, name: true, price_per_night: true, currency: true }
        }
      },
      take: 20,
      orderBy: [
        { is_superhost: 'desc' },
        { trust_score: 'desc' },
        { name: 'asc' }
      ]
    });

    const formattedUsers = users.map(user => ({
      id: user.id,
      name: user.name || 'Anonymous User',
      business_name: user.business_name,
      profile_picture_url: user.profile_picture_url,
      role: user.role,
      is_superhost: user.is_superhost,
      trust_score: user.trust_score,
      property_count: user.Room.length,
      sample_property: user.Room[0] || null
    }));

    res.json(formattedUsers);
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
