import { prisma } from './prisma.service.js';
import logger from '../utils/logger.js';
import crypto from 'crypto';

export interface CreateRoomInput {
  title: string;
  description?: string;
  price_per_night: number;
  category?: string;
  max_guests?: number;
  bedrooms?: number;
  beds?: number;
  baths?: number;
  location?: string;
  latitude?: number;
  longitude?: number;
  currency?: string;
  status?: 'DRAFT' | 'PUBLISHED';
  instant_book?: boolean;
  minimum_nights?: number;
  weekend_rate?: number;
}

export interface UpdateRoomInput {
  title?: string;
  description?: string;
  price_per_night?: number;
  category?: string;
  max_guests?: number;
  bedrooms?: number;
  beds?: number;
  baths?: number;
  location?: string;
  latitude?: number;
  longitude?: number;
  currency?: string;
  status?: 'DRAFT' | 'PUBLISHED';
  instant_book?: boolean;
  minimum_nights?: number;
  weekend_rate?: number;
}

class RoomsService {
  /**
   * Validate room input
   */
  private validateRoomInput(input: CreateRoomInput | UpdateRoomInput): void {
    if ('title' in input && input.title) {
      if (input.title.length < 3) {
        throw new Error('Room title must be at least 3 characters');
      }
      if (input.title.length > 150) {
        throw new Error('Room title cannot exceed 150 characters');
      }
    }

    if ('price_per_night' in input && input.price_per_night !== undefined) {
      if (input.price_per_night < 0) {
        throw new Error('Price per night must be non-negative');
      }
    }

    if ('max_guests' in input && input.max_guests !== undefined) {
      if (input.max_guests < 1 || input.max_guests > 100) {
        throw new Error('Max guests must be between 1 and 100');
      }
    }

    if ('bedrooms' in input && input.bedrooms !== undefined) {
      if (input.bedrooms < 0 || input.bedrooms > 50) {
        throw new Error('Bedrooms must be between 0 and 50');
      }
    }

    if ('beds' in input && input.beds !== undefined) {
      if (input.beds < 1 || input.beds > 100) {
        throw new Error('Beds must be between 1 and 100');
      }
    }

    if ('baths' in input && input.baths !== undefined) {
      if (input.baths < 1 || input.baths > 50) {
        throw new Error('Bathrooms must be between 1 and 50');
      }
    }
  }

  /**
   * Create a new room
   */
  async createRoom(input: CreateRoomInput, host_id: string): Promise<any> {
    try {
      this.validateRoomInput(input);

      if (!input.title) {
        throw new Error('Room title is required');
      }

      if (input.price_per_night === undefined) {
        throw new Error('Price per night is required');
      }

      // Create the room
      const room = await prisma.rooms.create({
        data: {
          id: crypto.randomUUID(),
          host_id: host_id,
          title: input.title,
          description: input.description || null,
          price_per_night: input.price_per_night,
          category: input.category || 'APARTMENT',
          max_guests: input.max_guests || 2,
          bedrooms: input.bedrooms || 1,
          bathrooms: input.baths || 1,
          location: input.location || '',
          latitude: input.latitude || null,
          longitude: input.longitude || null,
          currency: input.currency || 'KES',
          status: input.status || 'DRAFT',
          updated_at: new Date(),
        },
      });

      logger.info(`Room created: ID=${room.id}, Host=${host_id}`);
      return room;
    } catch (err) {
      logger.error(`Create room failed: ${err}`);
      throw err;
    }
  }

  /**
   * Get room by ID
   */
  async getRoom(roomId: string, includeImages: boolean = true): Promise<any> {
    try {
      const room = await prisma.rooms.findUnique({
        where: { id: roomId },
        include: {
          users: {
            select: {
              id: true,
              name: true,
              avatar: true,
            },
          },
          reviews: {
            select: {
              id: true,
              rating: true,
              comment: true,
              reviewer_id: true,
            },
          },
        },
      });

      if (!room) {
        throw new Error(`Room ${roomId} not found`);
      }

      return room;
    } catch (err) {
      logger.error(`Get room failed: ${err}`);
      throw err;
    }
  }

  /**
   * Get host's rooms
   */
  async getHostRooms(host_id: string, published?: boolean): Promise<any[]> {
    try {
      const whereClause: any = {
        host_id,
      };

      if (published !== undefined) {
        whereClause.status = published ? 'PUBLISHED' : 'DRAFT';
      }

      const rooms = await prisma.rooms.findMany({
        where: whereClause,
        include: {
          bookings: {
            select: {
              id: true,
              status: true,
              check_in: true,
              check_out: true,
            },
          },
        },
        orderBy: { created_at: 'desc' },
      });

      return rooms || [];
    } catch (err) {
      logger.error(`Get host rooms failed: ${err}`);
      throw err;
    }
  }

  /**
   * Update room
   */
  async updateRoom(roomId: string, input: UpdateRoomInput, host_id: string): Promise<any> {
    try {
      this.validateRoomInput(input);

      // Verify ownership
      const room = await prisma.rooms.findUnique({
        where: { id: roomId },
        select: { id: true, host_id: true },
      });

      if (!room) {
        throw new Error(`Room ${roomId} not found`);
      }

      if (room.host_id !== host_id) {
        throw new Error('Unauthorized: You do not own this room');
      }

      // Map input fields to Prisma schema
      const updateData: any = {};
      if (input.title !== undefined) updateData.title = input.title;
      if (input.description !== undefined) updateData.description = input.description;
      if (input.price_per_night !== undefined) updateData.pricePerNight = input.price_per_night;
      if (input.category !== undefined) updateData.category = input.category;
      if (input.max_guests !== undefined) updateData.maxGuests = input.max_guests;
      if (input.bedrooms !== undefined) updateData.bedrooms = input.bedrooms;
      if (input.baths !== undefined) updateData.bathrooms = input.baths;
      if (input.location !== undefined) updateData.location = input.location;
      if (input.latitude !== undefined) updateData.latitude = input.latitude;
      if (input.longitude !== undefined) updateData.longitude = input.longitude;
      if (input.currency !== undefined) updateData.currency = input.currency;
      if (input.status !== undefined) updateData.status = input.status;

      // Update room
      const updatedRoom = await prisma.rooms.update({
        where: { id: roomId },
        data: updateData,
      });

      logger.info(`Room updated: ID=${roomId}`);
      return updatedRoom;
    } catch (err) {
      logger.error(`Update room failed: ${err}`);
      throw err;
    }
  }

  /**
   * Delete room
   */
  async deleteRoom(roomId: string, host_id: string): Promise<void> {
    try {
      // Verify ownership
      const room = await prisma.rooms.findUnique({
        where: { id: roomId },
        select: { id: true, host_id: true },
      });

      if (!room) {
        throw new Error(`Room ${roomId} not found`);
      }

      if (room.host_id !== host_id) {
        throw new Error('Unauthorized: You do not own this room');
      }

      // Check for active bookings
      const activeBookings = await prisma.bookings.findMany({
        where: {
          room_id: roomId,
          status: { in: ['PENDING', 'CONFIRMED'] },
        },
        select: { id: true },
      });

      if (activeBookings && activeBookings.length > 0) {
        throw new Error('Cannot delete room with active bookings');
      }

      // Delete room (cascade will handle related records)
      await prisma.rooms.delete({
        where: { id: roomId },
      });

      logger.info(`Room deleted: ID=${roomId}`);
    } catch (err) {
      logger.error(`Delete room failed: ${err}`);
      throw err;
    }
  }

  /**
   * Publish/unpublish a room
   */
  async publishRoom(roomId: string, publish: boolean, host_id: string): Promise<any> {
    try {
      // Verify ownership
      const room = await prisma.rooms.findUnique({
        where: { id: roomId },
        select: { id: true, host_id: true, status: true },
      });

      if (!room) {
        throw new Error(`Room ${roomId} not found`);
      }

      if (room.host_id !== host_id) {
        throw new Error('Unauthorized: You do not own this room');
      }

      if (room.status === 'BANNED' && publish) {
        throw new Error('Cannot publish a banned room.');
      }

      const updatedRoom = await prisma.rooms.update({
        where: { id: roomId },
        data: {
          status: publish ? 'PUBLISHED' : 'DRAFT',
        },
      });

      logger.info(`Room ${publish ? 'published' : 'unpublished'}: ID=${roomId}`);
      return updatedRoom;
    } catch (err) {
      logger.error(`Publish/unpublish room failed: ${err}`);
      throw err;
    }
  }

  /**
   * Search rooms with filters
   */
  async searchRooms(filters: {
    location?: string;
    price_min?: number;
    price_max?: number;
    capacity?: number;
    check_in?: string;
    check_out?: string;
    is_eco?: boolean;
    limit?: number;
    offset?: number;
    category?: string;
    property_type?: string;
    bedrooms?: number;
    amenities?: string[];
  }): Promise<{ rooms: any[]; total: number }> {
    try {
      const whereClause: any = {
        status: 'PUBLISHED',
      };

      if (filters.location) {
        whereClause.location = {
          contains: filters.location,
          mode: 'insensitive',
        };
      }

      if (filters.price_min !== undefined || filters.price_max !== undefined) {
        whereClause.price_per_night = {};
        if (filters.price_min !== undefined) {
          whereClause.price_per_night.gte = filters.price_min;
        }
        if (filters.price_max !== undefined) {
          whereClause.price_per_night.lte = filters.price_max;
        }
      }

      if (filters.capacity) {
        whereClause.max_guests = {
          gte: filters.capacity,
        };
      }

      if (filters.category) {
        whereClause.category = filters.category;
      }

      if (filters.bedrooms) {
        whereClause.bedrooms = {
          gte: filters.bedrooms,
        };
      }

      if (filters.amenities && filters.amenities.length > 0) {
        whereClause.amenities = {
          hasEvery: filters.amenities,
        };
      }

      const limit = filters.limit || 20;
      const offset = filters.offset || 0;

      const [rooms, total] = await Promise.all([
        prisma.rooms.findMany({
          where: whereClause,
          include: {
            users: {
              select: {
                id: true,
                name: true,
                avatar: true,
              },
            },
          },
          orderBy: { created_at: 'desc' },
          skip: offset,
          take: limit,
        }),
        prisma.rooms.count({
          where: whereClause,
        }),
      ]);

      return {
        rooms: rooms || [],
        total: total || 0,
      };
    } catch (err) {
      logger.error(`Search rooms failed: ${err}`);
      throw err;
    }
  }

  /**
   * Add room images
   */
  async addRoomImage(roomId: string, imageUrl: string, isPrimary: boolean = false, hostId?: string): Promise<any> {
    try {
      // Verify room exists and ownership if hostId is provided
      if (hostId) {
        const room = await prisma.rooms.findUnique({
          where: { id: roomId },
          select: { id: true, host_id: true },
        });

        if (!room) {
          throw new Error(`Room ${roomId} not found`);
        }

        if (room.host_id !== hostId) {
          throw new Error('Unauthorized: You do not own this room');
        }
      }

      // Get existing images
      const room = await prisma.rooms.findUnique({
        where: { id: roomId },
        select: { images: true },
      });

      if (!room) {
        throw new Error(`Room ${roomId} not found`);
      }

      // Add new image to the array
      const updatedImages = [...(room.images || []), imageUrl];

      // Update room with new images array
      const updatedRoom = await prisma.rooms.update({
        where: { id: roomId },
        data: { images: updatedImages },
      });

      logger.info(`Room image added: RoomID=${roomId}`);
      return { id: updatedImages.length - 1, url: imageUrl, room_id: roomId };
    } catch (err) {
      logger.error(`Add room image failed: ${err}`);
      throw err;
    }
  }

  /**
   * Delete room image
   */
  async deleteRoomImage(imageId: string, host_id: string): Promise<void> {
    try {
      // For the new schema, imageId is actually the index or URL
      // This is a simplified implementation
      logger.info(`Room image deletion requested: ImageID=${imageId}`);

      // Note: With images as string array in Prisma schema, 
      // we'd need room ID to properly delete from the array
      // This method signature might need to change in the future
      throw new Error('deleteRoomImage needs room ID with new schema - use room update instead');
    } catch (err) {
      logger.error(`Delete room image failed: ${err}`);
      throw err;
    }
  }

  /**
   * Get featured rooms
   */
  async getFeaturedRooms(limit: number = 50): Promise<any[]> {
    try {
      const rooms = await prisma.rooms.findMany({
        where: {
          is_active: true,
          status: 'PUBLISHED',
        },
        include: {
          users: {
            select: {
              id: true,
              name: true,
              avatar: true,
            },
          },
        },
        orderBy: { avg_rating: 'desc' },
        take: limit,
      });

      return rooms || [];
    } catch (err) {
      logger.error(`Get featured rooms failed: ${err}`);
      throw err;
    }
  }

  /**
   * Get all amenities
   */
  async getAmenities(): Promise<any[]> {
    try {
      // Since amenities are now stored as arrays in rooms, 
      // we can aggregate unique amenities from all rooms
      const rooms = await prisma.rooms.findMany({
        select: { amenities: true },
        where: {
          status: 'PUBLISHED',
          amenities: {
            isEmpty: false,
          },
        },
      });

      // Extract unique amenities
      const amenitiesSet = new Set<string>();
      rooms.forEach(room => {
        room.amenities.forEach(amenity => amenitiesSet.add(amenity));
      });

      // Convert to array of objects for API compatibility
      return Array.from(amenitiesSet).sort().map((name, index) => ({
        id: index + 1,
        name,
      }));
    } catch (err) {
      logger.error(`Get amenities failed: ${err}`);
      throw err;
    }
  }
}

export default new RoomsService();
