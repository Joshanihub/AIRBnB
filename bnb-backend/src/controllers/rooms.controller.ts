import { Request, Response } from 'express';
import logger from '../utils/logger.js';
import prisma from '../config/db.js';
import { Prisma, Role } from '@prisma/client';

const MAX_IMAGES = 5;

export const createRoom = async (req: Request, res: Response) => {
  const { name, description, price_per_night, capacity, bedrooms, beds, baths, address } = req.body;
  const owner_id = parseInt((req as any).user.id);
  const userRole = (req as any).user.role;

  try {
    // SUPER_ADMINs can bypass subscription checks
    if (userRole !== Role.SUPER_ADMIN) {
      // 1. Get the user's current property count
      const propertyCount = await prisma.room.count({
        where: { owner_id: owner_id.toString() }
      });

      // 2. Get the user's active subscription and plan limits
      const subscription = await prisma.subscription.findFirst({
        where: { hostId: owner_id.toString(), status: 'ACTIVE' }
      });

      // For now, use a simple property limit based on subscription plan
      const propertyLimit = subscription?.plan === 'FREE' ? 1 : subscription?.plan === 'STARTER' ? 5 : subscription?.plan === 'PROFESSIONAL' ? 20 : null;

      // 4. Enforce the limit
      // If limit is null or undefined, it means unlimited. If it's 0, it also means unlimited in some plans.
      if (propertyLimit !== null && propertyLimit !== undefined && propertyCount >= propertyLimit) {
        return res.status(403).json({
          message: `You have reached your property limit of ${propertyLimit}. Please upgrade your plan to add more.`
        });
      }
    }

    // Proceed with room creation if the limit is not reached or user is SUPER_ADMIN
    const room = await prisma.room.create({
      data: {
        owner_id: owner_id.toString(),
        name: name,
        description,
        price_per_night: parseFloat(price_per_night),
        capacity: parseInt(capacity),
        bedrooms: parseInt(bedrooms),
        beds: parseInt(beds),
        baths: parseInt(baths),
        address,
        city: "Unknown", // Required field - should come from request
        country: "Unknown", // Required field - should come from request
        is_published: false,
      }
    });
    res.status(201).json(room);

  } catch (error: any) {
    logger.error('Create Room Error: ' + error.message);
    res.status(500).json({ message: "Failed to create room." });
  }
};

export const addRoomImages = async (req: Request, res: Response) => {
  const { id } = req.params;
  const owner_id = (req as any).user.id;
  const files = (req as any).files as any[] | undefined;

  if (!files || files.length === 0) {
    return res.status(400).json({ message: 'No images uploaded' });
  }

  try {
    const room = await prisma.room.findFirst({
      where: { id, owner_id }
    });

    if (!room) return res.status(404).json({ message: 'Room not found or unauthorized' });

    if (room.images.length + files.length > MAX_IMAGES) {
      return res.status(403).json({
        message: `Media limit exceeded. You can only have a maximum of ${MAX_IMAGES} images.`,
        current_count: room.images.length,
        can_upload: MAX_IMAGES - room.images.length
      });
    }

    const baseUrl = process.env.APP_URL || `http://localhost:${process.env.PORT || 5000}`;
    const newImages = files.map(file => `${baseUrl}/uploads/stays/${file.filename}`);
    
    await prisma.room.update({
      where: { id },
      data: {
        images: [...room.images, ...newImages]
      }
    });

    res.status(201).json({ message: `${newImages.length} image(s) uploaded successfully.` });

  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getAllRooms = async (req: Request, res: Response) => {
  try {
    const rooms = await prisma.room.findMany({
      where: { is_published: true },
      include: {
        users: { select: { id: true, name: true } },
      },
    });
    res.json(rooms);
  } catch (error: any) {
    res.status(500).json({ message: "Failed to retrieve rooms." });
  }
};

export const getRoomById = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const room = await prisma.room.findUnique({
      where: { id: parseInt(id) },
      include: {
        users: { select: { id: true, name: true } }
      }
    });
    if (!room) return res.status(404).json({ message: "Room not found" });
    res.json(room);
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
      where: { id, owner_id }
    });
    if (!room) return res.status(404).json({ message: 'Room not found or unauthorized' });

    const updated = await prisma.room.update({
      where: { id },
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
      where: { id, owner_id }
    });
    if (!room) return res.status(404).json({ message: 'Room not found or unauthorized' });

    await prisma.room.update({
      where: { id },
      data: { is_published: false }
    });
    res.json({ message: 'Room has been unpublished.' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getFeaturedRooms = async (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 6;
    const rooms = await prisma.room.findMany({
      where: { 
        is_published: true
      },
      include: {
        users: { select: { id: true, name: true } },
      },
      take: limit,
      orderBy: { created_at: 'desc' }
    });
    res.json(rooms);
  } catch (error: any) {
    logger.error('Get Featured Rooms Error: ' + error.message);
    res.status(500).json({ message: "Failed to retrieve featured rooms." });
  }
};

export const getPopularStays = async (req: Request, res: Response) => {
  try {
    const rooms = await prisma.room.findMany({
      where: {
        is_published: true,
      },
      include: {
        users: { select: { id: true, name: true } },
      },
      take: 8,
      orderBy: { created_at: 'desc' }
    });
    res.json(rooms);
  } catch (error: any) {
    logger.error('Get Popular Stays Error: ' + error.message);
    res.status(500).json({ message: "Failed to retrieve popular stays." });
  }
};

export const getSavedRooms = async (req: Request, res: Response) => {
  const user_id = (req as any).user.id;
  try {
    // Since savedRoom model doesn't exist, return empty array for now
    res.json([]);
  } catch (error: any) {
    res.status(500).json({ message: "Failed to retrieve saved rooms." });
  }
};

export const publishRoom = async (req: Request, res: Response) => {
  const { id } = req.params;
  const owner_id = (req as any).user.id;
  try {
    const room = await prisma.room.findFirst({
      where: { id, owner_id }
    });
    
    if (!room) return res.status(404).json({ message: 'Room not found or unauthorized' });
    if (room.images.length === 0) return res.status(400).json({ message: 'Room must have at least one image to publish' });
    
    const updated = await prisma.room.update({
      where: { id },
      data: { is_published: true, published_at: new Date() }
    });
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const toggleSaveRoom = async (req: Request, res: Response) => {
  const { id } = req.params;
  const user_id = (req as any).user.id;
  
  try {
    // Since savedRoom model doesn't exist, return a mock response
    res.json({ saved: true, message: 'Room saved functionality not implemented yet' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getSmartPricing = async (req: Request, res: Response) => {
  const { id } = req.params;
  const owner_id = (req as any).user.id;
  
  try {
    const room = await prisma.room.findFirst({
      where: { id, owner_id }
    });
    
    if (!room) return res.status(404).json({ message: 'Room not found or unauthorized' });
    
    // Simple smart pricing logic - can be enhanced with AI/ML
    const basePrice = room.price_per_night;
    const minPrice = Math.floor(basePrice * 0.7);
    const maxPrice = Math.ceil(basePrice * 1.3);
    
    res.json({
      enabled: false,
      base_price: basePrice,
      min_price: minPrice,
      max_price: maxPrice,
      current_price: room.price_per_night
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const becomeOwner = async (req: Request, res: Response) => {
  const user_id = (req as any).user.id;
  const { business_name, business_phone } = req.body;
  
  try {
    const user = await prisma.user.findUnique({
      where: { id: user_id }
    });
    
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.role === Role.HOST) return res.status(400).json({ message: 'User is already a host' });
    
    const updated = await prisma.user.update({
      where: { id: user_id },
      data: {
        role: Role.HOST
      }
    });
    
    res.json({
      message: 'User upgraded to host successfully.',
      user: updated
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
