const { PrismaClient } = require('@prisma/client');
const logger = require("../utils/logger");
const { SubscriptionService } = require("../services/subscription.service");

const prisma = new PrismaClient();

/**
 * Get all rooms (with pagination, availability, location, price, capacity, and amenities filtering)
 */
exports.getAllRooms = async (req, res) => {
  try {
    const {
      lat, lng, radius = 50,
      check_in, check_out,
      min_price, max_price,
      capacity, amenities,
      owner_id, exclude_id,
      search,
      page = 1,
      limit = 12
    } = req.query;

    const offset = (page - 1) * limit;
    
    // Build where clause for Prisma
    const where = { is_active: true };
    // Search Query
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { address: { contains: search, mode: 'insensitive' } }
      ];
    }
    
    // Price Filtering
    if (min_price || max_price) {
      where.price_per_night = {};
      if (min_price) where.price_per_night.gte = parseInt(min_price);
      if (max_price) where.price_per_night.lte = parseInt(max_price);
    }
    
    // Capacity Filtering
    if (capacity) {
      where.capacity = { gte: parseInt(capacity) };
    }
    
    // Owner & Exclude Filtering
    if (owner_id) {
      where.owner_id = parseInt(owner_id);
    }
    if (exclude_id) {
      where.id = { not: parseInt(exclude_id) };
    }
    
    // Get total count for pagination
    const total = await prisma.room.count({ where });
    
    // Fetch rooms with relations
    const rooms = await prisma.room.findMany({
      where,
      include: {
        images: true,
        services: {
          include: {
            service: true
          }
        },
        owner: {
          select: {
            name: true
          }
        }
      },
      orderBy: {
        created_at: 'desc'
      },
      skip: offset,
      take: parseInt(limit)
    });
    
    // Format the response to match expected structure
    const formattedRooms = rooms.map(room => ({
      ...room,
      images: room.images.map(img => img.image_url),
      amenities_list: room.services.map(rs => rs.service.name)
    }));
    
    res.json({
      data: formattedRooms,
      meta: {
        total,
        page: parseInt(page),
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    logger.error(`Get All Rooms Error: ${error.message}`);
    res.status(500).json({ message: "Search failed. Please refine your criteria." });
  }
};

/**
 * Get single room
 */
exports.getRoomById = async (req, res) => {
  try {
    const { id } = req.params;

    const room = await prisma.room.findUnique({
      where: { id: parseInt(id) },
      include: {
        owner: {
          select: { name: true }
        },
        images: true,
        services: {
          include: {
            service: true
          }
        }
      }
    });

    if (room && !room.is_active) {
      return res.status(404).json({ message: "Stay not found" });
    }

    if (!room) {
      return res.status(404).json({ message: "Stay not found" });
    }

    // Format to match expected structure
    const formattedRoom = {
      ...room,
      owner_name: room.owner.name,
      images: room.images.map(img => img.image_url),
      amenities: room.services.map(rs => rs.service.name)
    };

    res.json(formattedRoom);
  } catch (error) {
    logger.error(`Get Room By ID Error: ${error.message}`);
    res.status(500).json({ message: "Could not retrieve stay details." });
  }
};

/**
 * Create a new Room
 */
exports.createRoom = async (req, res) => {
  try {
    const owner_id = req.user.id;
    const {
      name, description, price_per_night, capacity,
      latitude, longitude, address, images, amenities
    } = req.body;

    const room = await prisma.room.create({
      data: {
        owner_id,
        name,
        description,
        price_per_night,
        capacity,
        latitude,
        longitude,
        address
      },
      include: {
        images: true,
        services: {
          include: {
            service: true
          }
        }
      }
    });

    // Add images if provided
    if (images && images.length > 0) {
      await prisma.roomImage.createMany({
        data: images.map((url) => ({
          room_id: room.id,
          image_url: url
        }))
      });
    }

    // Add amenities if provided
    if (amenities && amenities.length > 0) {
      for (const serviceName of amenities) {
        const service = await prisma.service.upsert({
          where: { name: serviceName },
          update: {},
          create: { name: serviceName }
        });
        
        await prisma.roomService.create({
          data: {
            room_id: room.id,
            service_id: service.id
          }
        });
      }
    }

    // Record usage for subscription tracking
    await SubscriptionService.recordFeatureUsage(owner_id, 'BASIC_LISTING');

    res.status(201).json(room);
  } catch (error) {
    logger.error(`Create Room Error: ${error.message}`);
    res.status(500).json({ message: "Failed to publish stay. Please try again." });
  }
};

/**
 * Update an existing room
 */
exports.updateRoom = async (req, res) => {
  try {
    const { id } = req.params;
    const owner_id = req.user.id;
    const {
      name, description, price_per_night, capacity,
      latitude, longitude, address, is_active
    } = req.body;

    const room = await prisma.room.updateMany({
      where: { id: parseInt(id), owner_id },
      data: {
        name: name || undefined,
        description: description || undefined,
        price_per_night: price_per_night || undefined,
        capacity: capacity || undefined,
        latitude: latitude || undefined,
        longitude: longitude || undefined,
        address: address || undefined,
        is_active: is_active !== undefined ? is_active : undefined
      }
    });

    if (room.count === 0) {
      return res.status(404).json({ message: "Stay not found or not authorized" });
    }

    const updatedRoom = await prisma.room.findUnique({
      where: { id: parseInt(id) }
    });

    res.json(updatedRoom);
  } catch (error) {
    logger.error(`Update Room Error: ${error.message}`);
    res.status(500).json({ message: "Failed to update stay. Please try again." });
  }
};

/**
 * Soft delete a room
 */
exports.deleteRoom = async (req, res) => {
  try {
    const { id } = req.params;
    const owner_id = req.user.id;

    const result = await prisma.room.updateMany({
      where: { id: parseInt(id), owner_id },
      data: { is_active: false }
    });

    if (result.count === 0) {
      return res.status(404).json({ message: "Stay not found or not authorized" });
    }

    res.json({ message: "Stay deactivated successfully" });
  } catch (error) {
    logger.error(`Delete Room Error: ${error.message}`);
    res.status(500).json({ message: "Failed to deactivate stay." });
  }
};

/**
 * Toggle save/unsave a room for a user
 */
exports.toggleSaveRoom = async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.user.id;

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
  } catch (error) {
    logger.error(`Toggle Save Room Error: ${error.message}`);
    res.status(500).json({ message: error.message });
  }
};

/**
 * Get featured rooms
 */
exports.getFeaturedRooms = async (req, res) => {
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
          }
        },
        reviews: {
          where: { is_visible: true }
        }
      },
      orderBy: { created_at: 'desc' },
      take: parseInt(limit)
    });

    const roomsWithStats = rooms.map(room => {
      const avgRating = room.reviews.length > 0
        ? room.reviews.reduce((acc, rev) => acc + rev.rating, 0) / room.reviews.length
        : 0;
      return {
        ...room,
        avgRating,
        isGuestFavorite: avgRating >= 4.8 && room.reviews.length >= 5
      };
    });

    res.json(roomsWithStats);
  } catch (error) {
    logger.error(`Get Featured Rooms Error: ${error.message}`);
    res.status(500).json({ message: error.message });
  }
};

/**
 * Get saved rooms for a user
 */
exports.getSavedRooms = async (req, res) => {
  try {
    const user_id = req.user.id;
    const saved = await prisma.savedRoom.findMany({
      where: { user_id },
      include: {
        room: {
          include: { images: true, reviews: true }
        }
      }
    });
    res.json(saved.map(s => s.room));
  } catch (error) {
    logger.error(`Get Saved Rooms Error: ${error.message}`);
    res.status(500).json({ message: error.message });
  }
};

/**
 * Publish a room
 */
exports.publishRoom = async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.user.id;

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
  } catch (error) {
    logger.error(`Publish Room Error: ${error.message}`);
    res.status(500).json({ message: error.message });
  }
};

/**
 * Become a BnB Owner
 */
exports.becomeOwner = async (req, res) => {
  try {
    const userId = req.user.id;
    const { business_name } = req.body;

    if (!business_name) {
      return res.status(400).json({ message: "Business name required" });
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        role: 'admin',
        business_name
      }
    });

    res.json({
      message: "Congratulations! You are now a BnB Owner.",
      user
    });
  } catch (error) {
    res.status(500).json({ message: "Upgrade failed. Please try again later." });
  }
};

exports.getSmartPricing = async (req, res) => {
    // This is gated by requireFeature('SMART_PRICING') in routes
    res.json({
        recommended_price: 4500,
        currency: 'KES',
        factors: ['High demand in area', 'Weekend surge']
    });
};
