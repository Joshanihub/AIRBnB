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
    // Super Admins should NOT create rooms - they use admin endpoints
    if (userRole === Role.SUPER_ADMIN) {
      return res.status(403).json({
        message: 'Super Admins cannot create rooms. Use admin endpoints for property management.',
        admin_endpoint: '/api/v1/admin/properties'
      });
    }

    // Only HOSTs can create rooms
    if (userRole !== Role.HOST) {
      return res.status(403).json({
        message: 'Only hosts can create rooms'
      });
    }

    // Subscription limits are enforced by middleware

    // Create the room
    const room = await prisma.room.create({
      data: {
        owner_id: owner_id,
        name: name,
        description,
        price_per_night: parseFloat(price_per_night),
        capacity: parseInt(capacity),
        bedrooms: parseInt(bedrooms),
        beds: parseInt(beds),
        baths: parseInt(baths),
        address,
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
      where: { id: parseInt(id), owner_id }
    });

    if (!room) return res.status(404).json({ message: 'Room not found or unauthorized' });

    const roomImages = await prisma.roomImage.findMany({
      where: { room_id: parseInt(id) }
    });

    if (roomImages.length + files.length > MAX_IMAGES) {
      return res.status(403).json({
        message: `Media limit exceeded. You can only have a maximum of ${MAX_IMAGES} images.`,
        current_count: roomImages.length,
        can_upload: MAX_IMAGES - roomImages.length
      });
    }

    const baseUrl = process.env.APP_URL || `http://localhost:${process.env.PORT || 5000}`;
    
    // Create new room images
    const newRoomImages = files.map(file => ({
      room_id: parseInt(id),
      image_url: `${baseUrl}/uploads/stays/${file.filename}`,
      is_primary: false
    }));
    
    await prisma.roomImage.createMany({
      data: newRoomImages
    });

    res.status(201).json({ message: `${newRoomImages.length} image(s) uploaded successfully.` });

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
        users: { select: { id: true, name: true, trust_score: true, is_verified: true, is_superhost: true, profile_picture_url: true, business_name: true } },
        RoomImage: {
          select: { id: true, image_url: true, is_primary: true },
          orderBy: { is_primary: 'desc' }
        },
        Review: {
          include: {
            users: {
              select: { id: true, name: true, profile_picture_url: true, trust_score: true, is_verified: true }
            },
      HostReply: {
        select: { id: true, content: true, created_at: true, users: { select: { name: true } } }
      }
          },
          where: { is_visible: true },
          orderBy: { created_at: 'desc' }
        },
        _count: {
          select: { Review: true }
        }
      }
    }) as any;
    if (!room) return res.status(404).json({ message: "Room not found" });

    // Transform the data to match frontend expectations
    const transformedRoom = {
      ...room,
      images: room.RoomImage,
      reviews: room.Review.map((review: any) => ({
        ...review,
        host_replies: review.HostReply
      })),
      avgRating: room.Review.length > 0
        ? room.Review.reduce((sum: number, review: any) => sum + review.rating, 0) / room.Review.length
        : 0,
      owner: room.users
    };

    res.json(transformedRoom);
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
        RoomImage: {
          select: { id: true, image_url: true, is_primary: true },
          orderBy: { is_primary: 'desc' },
          take: 3
        }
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
    const saved = await prisma.savedRoom.findMany({
      where: { user_id },
      include: {
        Room: {
          include: {
            RoomImage: {
              where: { is_primary: true },
              take: 1,
              select: { image_url: true }
            },
            users: { select: { id: true, name: true } }
          }
        }
      },
      orderBy: { created_at: 'desc' }
    });

    const normalized = saved.map((entry) => ({
      id: entry.id,
      room_id: entry.room_id,
      category: entry.category,
      created_at: entry.created_at,
      room: {
        ...entry.Room,
        image_url: entry.Room?.RoomImage?.[0]?.image_url || null
      }
    }));

    res.json(normalized);
  } catch (error: any) {
    res.status(500).json({ message: "Failed to retrieve saved rooms." });
  }
};

export const publishRoom = async (req: Request, res: Response) => {
  const { id } = req.params;
  const owner_id = (req as any).user.id;
  try {
    const room = await prisma.room.findFirst({
      where: { id: parseInt(id), owner_id }
    });
    
    const roomImages = await prisma.roomImage.findMany({
      where: { room_id: parseInt(id) }
    });
    
    if (!room) return res.status(404).json({ message: 'Room not found or unauthorized' });
    if (roomImages.length === 0) return res.status(400).json({ message: 'Room must have at least one image to publish' });
    
    const updated = await prisma.room.update({
      where: { id: parseInt(id) },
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
    const room_id = parseInt(id);
    const existing = await prisma.savedRoom.findUnique({
      where: { user_id_room_id: { user_id, room_id } }
    });

    if (existing) {
      await prisma.savedRoom.delete({ where: { id: existing.id } });
      return res.json({ saved: false, message: 'Room removed from saved list.' });
    }

    await prisma.savedRoom.create({
      data: {
        user_id,
        room_id,
        category: 'favorite'
      }
    });

    res.json({ saved: true, message: 'Room saved successfully.' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getSmartPricing = async (req: Request, res: Response) => {
  const { id } = req.params;
  const owner_id = (req as any).user.id;
  
  try {
    const room = await prisma.room.findFirst({
      where: { id: parseInt(id), owner_id }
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

export const getRoomBookedDates = async (req: Request, res: Response) => {
  const { id } = req.params;
  
  try {
    const bookings = await prisma.booking.findMany({
      where: {
        room_id: parseInt(id),
        status: {
          in: ['pending', 'confirmed', 'checked_in']
        }
      },
      select: {
        check_in: true,
        check_out: true
      }
    });
    
    // Convert bookings to array of blocked dates
    const blockedDates: string[] = [];
    bookings.forEach(booking => {
      const start = new Date(booking.check_in);
      const end = new Date(booking.check_out);
      
      // Add all dates from check_in to check_out (exclusive)
      for (let date = new Date(start); date < end; date.setDate(date.getDate() + 1)) {
        blockedDates.push(date.toISOString().split('T')[0]); // Format as YYYY-MM-DD
      }
    });
    
    res.json({ blocked_dates: blockedDates });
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
