import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

router.get("/", async (req, res) => {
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
          // Amenities filter would require joining RoomService
        ]
      },
      include: { images: true, services: { include: { service: true } } }
    });

    res.json(rooms);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/suggestions", async (req, res) => {
  const { q } = req.query;
  if (!q) return res.json([]);

  try {
    const suggestions = await prisma.room.findMany({
      where: {
        is_published: true,
        name: { contains: String(q), mode: 'insensitive' }
      },
      select: { name: true, address: true },
      take: 5
    });
    res.json(suggestions);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
