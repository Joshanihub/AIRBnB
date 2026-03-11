import { Request, Response } from 'express';
import prisma from '../config/db.js';
import logger from '../utils/logger.js';

export const getFavorites = async (req: Request, res: Response) => {
  const user_id = (req as any).user.id;

  try {
    const savedRooms = await prisma.savedRoom.findMany({
      where: { user_id },
      include: {
        Room: {
          select: {
            id: true,
            name: true,
            address: true,
            price_per_night: true,
            avg_rating: true,
            review_count: true,
            RoomImage: { where: { is_primary: true }, take: 1 }
          }
        }
      },
      orderBy: { created_at: 'desc' }
    });

    const favorites = savedRooms.map((sr) => ({
      id: sr.Room.id,
      name: sr.Room.name,
      image: (sr.Room as any).RoomImage?.[0]?.image_url || undefined,
      type: 'room' as const,
      location: sr.Room.address || undefined,
      rating: sr.Room.avg_rating ? Number(sr.Room.avg_rating) : undefined,
      reviews: sr.Room.review_count || undefined,
      price: sr.Room.price_per_night,
      addedAt: sr.created_at.toISOString()
    }));

    res.json(favorites);
  } catch (error: any) {
    logger.error('Get favorites error: ' + error.message);
    res.status(500).json({ message: error.message });
  }
};

export const addFavorite = async (req: Request, res: Response) => {
  const user_id = (req as any).user.id;
  const { itemId, type } = req.body;

  if (type !== 'room') {
    return res.status(400).json({ message: 'Only room favorites are supported currently' });
  }

  try {
    const room = await prisma.room.findUnique({ where: { id: itemId } });
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    const existing = await prisma.savedRoom.findUnique({
      where: { user_id_room_id: { user_id, room_id: itemId } }
    });

    if (existing) {
      return res.status(409).json({ message: 'Already in favorites' });
    }

    await prisma.savedRoom.create({
      data: { user_id, room_id: itemId }
    });

    res.status(201).json({ message: 'Added to favorites' });
  } catch (error: any) {
    logger.error('Add favorite error: ' + error.message);
    res.status(500).json({ message: error.message });
  }
};

export const removeFavorite = async (req: Request, res: Response) => {
  const user_id = (req as any).user.id;
  const { type, id } = req.params;

  if (type !== 'room') {
    return res.status(400).json({ message: 'Only room favorites are supported currently' });
  }

  try {
    const existing = await prisma.savedRoom.findUnique({
      where: { user_id_room_id: { user_id, room_id: parseInt(id) } }
    });

    if (!existing) {
      return res.status(404).json({ message: 'Favorite not found' });
    }

    await prisma.savedRoom.delete({
      where: { id: existing.id }
    });

    res.json({ message: 'Removed from favorites' });
  } catch (error: any) {
    logger.error('Remove favorite error: ' + error.message);
    res.status(500).json({ message: error.message });
  }
};
