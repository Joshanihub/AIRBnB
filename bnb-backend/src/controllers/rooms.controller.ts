import { Request, Response } from 'express';
import logger from '../utils/logger';
import prisma from '../config/db';
import { AIOpsService } from '../services/ai-ops.service';

const MAX_IMAGES = 10;

export const getAllRooms = async (req: Request, res: Response) => {
  const { search, category } = req.query;
  try {
    const rooms = await prisma.room.findMany({
      where: {
        is_published: true,
        OR: search ? [
          { name: { contains: String(search), mode: 'insensitive' } },
          { address: { contains: String(search), mode: 'insensitive' } }
        ] : undefined
      },
      include: {
        images: true,
        services: { include: { service: true } },
        owner: {
            select: {
                id: true,
                name: true,
                is_superhost: true,
                trust_score: true,
                is_verified: true
            } as any
        },
        reviews: {
          where: { is_visible: true }
        }
      },
      orderBy: { created_at: 'desc' }
    }) as any[];

    const roomsWithStats = rooms.map(room => {
      const avgRating = room.reviews.length > 0
        ? room.reviews.reduce((acc: number, rev: any) => acc + rev.rating, 0) / room.reviews.length
        : 0;
      return {
        ...room,
        avgRating,
        isGuestFavorite: avgRating >= 4.8 && room.reviews.length >= 5
      };
    });

    res.json(roomsWithStats);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getFeaturedRooms = async (req: Request, res: Response) => {
  const { limit = 6 } = req.query;
  try {
    const rooms = await prisma.room.findMany({
      where: {
        is_published: true,
        is_active: true
      },
      include: {
        images: {
          where: { is_primary: true }
        },
        owner: {
          select: {
            id: true,
            name: true,
            is_superhost: true,
            trust_score: true,
            is_verified: true
          } as any
        },
        reviews: {
          where: { is_visible: true }
        }
      },
      orderBy: { created_at: 'desc' },
      take: parseInt(limit as string)
    }) as any[];

    const roomsWithStats = rooms.map(room => {
      const avgRating = room.reviews.length > 0
        ? room.reviews.reduce((acc: number, rev: any) => acc + rev.rating, 0) / room.reviews.length
        : 0;
      return {
        ...room,
        avgRating,
        isGuestFavorite: avgRating >= 4.8 && room.reviews.length >= 5
      };
    });

    res.json(roomsWithStats);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const updateRoom = async (req: Request, res: Response) => {
  const { id } = req.params;
  const owner_id = (req as any).user.id;
  const updateData = req.body;

  try {
    const room = await prisma.room.findFirst({
      where: { id: parseInt(id), owner_id }
    });
    if (!room) return res.status(404).json({ message: 'Room not found or unauthorized' });

    const updated = await prisma.room.update({
      where: { id: parseInt(id) },
      data: updateData
    });
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteRoom = async (req: Request, res: Response) => {
  const { id } = req.params;
  const owner_id = (req as any).user.id;
  try {
    const room = await prisma.room.findFirst({
      where: { id: parseInt(id), owner_id }
    });
    if (!room) return res.status(404).json({ message: 'Room not found or unauthorized' });

    await prisma.room.update({
      where: { id: parseInt(id) },
      data: { is_active: false }
    });
    res.json({ message: 'Room archived' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const addRoomImages = async (req: Request, res: Response) => {
  const { id } = req.params;
  const owner_id = (req as any).user.id;
  const files = (req as any).files as any[] | undefined;

  try {
    const room = await prisma.room.findFirst({
      where: { id: parseInt(id), owner_id }
    });
    if (!room) return res.status(404).json({ message: 'Room not found or unauthorized' });

    if (!files || files.length === 0) {
      return res.status(400).json({ message: 'No images uploaded' });
    }

    const baseUrl = process.env.APP_URL || `http://localhost:${process.env.PORT || 5000}`;
    const images = await prisma.roomImage.createMany({
      data: files.map((file, index) => ({
        room_id: parseInt(id),
        image_url: `${baseUrl}/uploads/stays/${file.filename}`,
        is_primary: index === 0
      }))
    });

    res.status(201).json({ message: 'Images uploaded', count: images.count });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getRoomById = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const room = await prisma.room.findUnique({
      where: { id: parseInt(id) },
      include: {
        images: true,
        services: { include: { service: true } },
        owner: {
          select: {
            id: true,
            name: true,
            business_name: true,
            email: true,
            phone: true,
            is_superhost: true,
            profile_picture_url: true,
            trust_score: true,
            is_verified: true
          } as any
        },
        reviews: {
          where: { is_visible: true },
          include: {
              user: { select: { name: true, profile_picture_url: true, is_verified: true, trust_score: true } as any },
              host_replies: { include: { host: { select: { name: true } } } }
          },
          orderBy: { created_at: 'desc' }
        }
      }
    });

    if (!room) return res.status(404).json({ message: "Room not found" });

    const avgRating = room.reviews.length > 0
      ? room.reviews.reduce((acc: number, rev: any) => acc + rev.rating, 0) / room.reviews.length
      : 0;

    res.json({
      ...room,
      avgRating,
      isGuestFavorite: avgRating >= 4.8 && room.reviews.length >= 5
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const createRoom = async (req: Request, res: Response) => {
  const {
    name, description, about_space, price_per_night, capacity,
    bedrooms, beds, baths, address, images, self_check_in,
    house_rules, cancellation_policy, outcomes, experience_tags
  } = req.body;
  const owner_id = (req as any).user.id;

  if (images && images.length > MAX_IMAGES) {
    return res.status(400).json({ message: `Maximum of ${MAX_IMAGES} images allowed` });
  }

  try {
    const room = await prisma.room.create({
      data: {
        owner_id,
        name,
        description,
        about_space,
        price_per_night: parseInt(price_per_night),
        capacity: parseInt(capacity),
        bedrooms: parseInt(bedrooms),
        beds: parseInt(beds),
        baths: parseInt(baths),
        address,
        self_check_in: Boolean(self_check_in),
        house_rules: house_rules || { positive: [], negative: [] },
        cancellation_policy,
        outcomes: outcomes || {},
        experience_tags: experience_tags || [],
        test_session_id: (req as any).test_session_id,
        images: {
          create: images?.map((url: string, index: number) => ({
            image_url: url,
            is_primary: index === 0
          }))
        }
      } as any
    });

    await prisma.auditLog.create({
      data: { user_id: owner_id, action: 'CREATE', entity: 'room', entity_id: room.id }
    });

    res.status(201).json(room);
  } catch (error: any) {
    logger.error('Create Room Error: ' + error.message);
    res.status(500).json({ message: "Failed to create room: " + error.message });
  }
};

export const getSmartPricing = async (req: Request, res: Response) => {
    const { id } = req.params;
    const user_id = (req as any).user.id;

    try {
        const room = await prisma.room.findUnique({ where: { id: parseInt(id) } });
        if (!room || room.owner_id !== user_id) {
            return res.status(403).json({ message: "Unauthorized or room not found" });
        }

        const pricing = await AIOpsService.getSmartPricing(parseInt(id));
        res.json(pricing);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const toggleSaveRoom = async (req: Request, res: Response) => {
  const { id } = req.params;
  const user_id = (req as any).user.id;

  try {
    const existing = await prisma.savedRoom.findUnique({
      where: { user_id_room_id: { user_id, room_id: parseInt(id) } }
    });

    if (existing) {
      await prisma.savedRoom.delete({
        where: { id: existing.id }
      });
      return res.json({ saved: false });
    } else {
      await prisma.savedRoom.create({
        data: { user_id, room_id: parseInt(id) }
      });
      return res.json({ saved: true });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getSavedRooms = async (req: Request, res: Response) => {
  const user_id = (req as any).user.id;
  try {
    const saved = await prisma.savedRoom.findMany({
      where: { user_id },
      include: {
        room: {
          include: { images: true, reviews: true }
        }
      }
    });
    res.json(saved.map(s => s.room));
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const publishRoom = async (req: Request, res: Response) => {
  const { id } = req.params;
  const user_id = (req as any).user.id;

  try {
    const room = await prisma.room.findFirst({
      where: { id: parseInt(id), owner_id: user_id }
    });

    if (!room) {
      return res.status(404).json({ message: "Room not found or you don't own this room" });
    }

    const updatedRoom = await prisma.room.update({
      where: { id: parseInt(id) },
      data: { is_published: true }
    });

    res.json(updatedRoom);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const becomeOwner = async (req: Request, res: Response) => {
  const user_id = (req as any).user.id;

  try {
    const user = await prisma.user.findUnique({
      where: { id: user_id }
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const updatedUser = await prisma.user.update({
      where: { id: user_id },
      data: { role: 'host' as any }
    });

    res.json({ message: "You are now an owner", user: updatedUser });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
