import { Request, Response } from 'express';
import prisma from '../config/db';
import logger from '../utils/logger';

export const searchRooms = async (req: Request, res: Response) => {
  const { q, minPrice, maxPrice, capacity, amenities } = req.query;

  try {
    const rooms = await prisma.room.findMany({
      where: {
        is_published: true,
        is_active: true,
        AND: [
          q ? {
            OR: [
              { name: { contains: String(q), mode: 'insensitive' } },
              { address: { contains: String(q), mode: 'insensitive' } },
              { description: { contains: String(q), mode: 'insensitive' } },
            ]
          } : {},
          minPrice ? { price_per_night: { gte: parseInt(String(minPrice)) } } : {},
          maxPrice ? { price_per_night: { lte: parseInt(String(maxPrice)) } } : {},
          capacity ? { capacity: { gte: parseInt(String(capacity)) } } : {},
        ]
      },
      include: {
        images: true,
        services: { include: { service: true } },
        reviews: {
          where: { is_visible: true }
        }
      }
    });

    // Calculate dynamic metrics
    const roomsWithMetrics = rooms.map(room => {
      const avgRating = room.reviews.length > 0
        ? room.reviews.reduce((acc, rev) => acc + rev.rating, 0) / room.reviews.length
        : 0;
      return {
        ...room,
        avgRating,
        isGuestFavorite: avgRating >= 4.8 && room.reviews.length >= 5
      };
    });

    res.json({ data: roomsWithMetrics }); // Wrap in data object to match frontend expectation
  } catch (error: any) {
    logger.error('Search rooms error: ' + error.message);
    res.status(500).json({ message: error.message });
  }
};

export const getSuggestions = async (req: Request, res: Response) => {
  const { q } = req.query;
  if (!q) return res.json([]);

  try {
    const suggestions = await prisma.room.findMany({
      where: {
        is_published: true,
        name: { contains: String(q), mode: 'insensitive' }
      },
      select: { id: true, name: true, address: true },
      take: 5
    });
    res.json(suggestions);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getPopularDestinations = async (req: Request, res: Response) => {
  try {
    const destinations = await prisma.room.findMany({
      where: { is_published: true },
      distinct: ['address'],
      select: { address: true },
      take: 6
    });
    res.json(destinations.map(d => d.address));
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
