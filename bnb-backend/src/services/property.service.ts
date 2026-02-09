/**
 * Property Service
 * Handles property management with subscription enforcement and search
 */

import { PrismaClient, Role } from '@prisma/client';
import { NotificationService } from './notification.service.js';
import { AuditService } from './audit.service.js';

const prisma = new PrismaClient();

interface CreateRoomInput {
  title: string;
  description?: string;
  pricePerNight: number;
  cleaningFee?: number;
  currency?: string;
  maxGuests?: number;
  bedrooms?: number;
  bathrooms?: number;
  latitude?: number;
  longitude?: number;
  address?: string;
  houseRules?: any;
  cancellationPolicy?: string;
}

interface UpdateRoomInput {
  title?: string;
  description?: string;
  pricePerNight?: number;
  cleaningFee?: number;
  maxGuests?: number;
  bedrooms?: number;
  bathrooms?: number;
  latitude?: number;
  longitude?: number;
  address?: string;
}

interface SearchRoomFilters {
  query?: string;
  location?: string;
  checkIn?: Date;
  checkOut?: Date;
  guests?: number;
  page?: number;
  limit?: number;
}

export class PropertyService {
  private notificationService = new NotificationService();
  private auditService = new AuditService();

  /**
   * Get subscription limits for a host
   */
  private async getSubscriptionLimits(hostId: number) {
    const host = await prisma.user.findUnique({
      where: { id: hostId, role: Role.HOST },
      include: {
        Subscription: {
          include: {
            Plan: true
          }
        }
      }
    });

    if (!host) {
      throw new Error('Host not found');
    }

    const limits = {
      'free': { maxProperties: 1, featured: false },
      'starter': { maxProperties: 5, featured: false },
      'professional': { maxProperties: 20, featured: true },
      'enterprise': { maxProperties: 100, featured: true }
    };

    const planName = host.Subscription?.[0]?.Plan?.name as string || 'free';
    const planKey = planName.toLowerCase() as keyof typeof limits;
    
    return {
      host,
      limits: limits[planKey] || limits.free
    };
  }

  /**
   * Create a new room
   */
  async createRoom(userId: string, input: CreateRoomInput) {
    // Get host profile
    const host = await prisma.user.findUnique({
      where: { id: parseInt(userId), role: Role.HOST },
      include: {
        Room: {
          where: {
            is_active: true
          }
        }
      }
    });

    if (!host) {
      throw new Error('Host profile not found. Please complete host registration.');
    }

    // Check if host is verified
    if (!host.is_verified) {
      throw new Error('Host must be verified before creating properties');
    }

    // Check if host is suspended
    if (!host.is_active) {
      throw new Error('Host account is suspended');
    }

    // Check subscription limits
    const { limits } = await this.getSubscriptionLimits(host.id);

    if ((host.Room?.length || 0) >= limits.maxProperties) {
      throw new Error(
        `Property limit reached. Current: ${host.Room?.length || 0}, Maximum: ${limits.maxProperties}.`
      );
    }

    // Create room
    const room = await prisma.$transaction(async (tx) => {
      const newRoom = await tx.room.create({
        data: {
          owner_id: host.id,
          name: input.title,
          description: input.description,
          about_space: input.description,
          price_per_night: input.pricePerNight,
          cleaning_fee: input.cleaningFee || 0,
          currency: input.currency || 'USD',
          capacity: input.maxGuests || 2,
          bedrooms: input.bedrooms || 1,
          beds: input.bedrooms || 1,
          baths: input.bathrooms || 1,
          is_active: true,
          is_published: false,
          latitude: input.latitude,
          longitude: input.longitude,
          address: input.address,
          house_rules: input.houseRules ? JSON.stringify(input.houseRules) : undefined,
          cancellation_policy: input.cancellationPolicy || 'flexible'
        },
        include: {
          users: true
        }
      });

      // Update host stats
      await tx.user.update({
        where: { id: host.id },
        data: {
          loyalty_points: {
            increment: 10
          }
        }
      });

      // Log creation
      await this.auditService.log({
        actorId: userId,
        actorRole: 'HOST',
        action: 'CREATE',
        targetType: 'room',
        targetId: newRoom.id.toString(),
        metadata: { name: input.title, status: 'draft' },
        ipAddress: '',
        userAgent: ''
      });

      // Notify host
      await this.notificationService.create({
        userId,
        type: 'ROOM_CREATED',
        title: 'Room Created',
        message: `Your room "${input.title}" has been created successfully.`,
        actionUrl: `/host/rooms/${newRoom.id}`
      });

      return newRoom;
    });

    return room;
  }

  /**
   * Update room
   */
  async updateRoom(
    roomId: string,
    userId: string,
    input: UpdateRoomInput
  ) {
    const room = await prisma.room.findUnique({
      where: { id: parseInt(roomId) },
      include: {
        users: true
      }
    });

    if (!room) {
      throw new Error('Room not found');
    }

    // Authorization check
    if (room.owner_id !== parseInt(userId)) {
      throw new Error('Unauthorized to update this room');
    }

    // Update room
    const updated = await prisma.room.update({
      where: { id: parseInt(roomId) },
      data: {
        name: input.title || room.name,
        description: input.description || room.description,
        price_per_night: input.pricePerNight || room.price_per_night,
        cleaning_fee: input.cleaningFee || room.cleaning_fee,
        capacity: input.maxGuests || room.capacity,
        bedrooms: input.bedrooms || room.bedrooms,
        baths: input.bathrooms || room.baths,
        latitude: input.latitude || room.latitude,
        longitude: input.longitude || room.longitude,
        address: input.address || room.address,
        is_published: room.is_published
      },
      include: {
        users: true
      }
    });

    // Log update
    await this.auditService.log({
      actorId: userId,
      actorRole: 'HOST',
      action: 'UPDATE',
      targetType: 'room',
      targetId: roomId,
      metadata: { name: input.title },
      ipAddress: '',
      userAgent: ''
    });

    return updated;
  }

  /**
   * Get room by ID
   */
  async getRoom(roomId: string, userId?: string) {
    const room = await prisma.room.findUnique({
      where: { id: parseInt(roomId) },
      include: {
        users: true,
        RoomImage: true,
        RoomService: {
          include: {
            RoomAmenity: true
          }
        }
      }
    });

    if (!room) {
      throw new Error('Room not found');
    }

    // Authorization check for private rooms
    if (userId && room.owner_id !== parseInt(userId) && !room.is_published) {
      throw new Error('Unauthorized to view this room');
    }

    return room;
  }

  /**
   * Get rooms for a host
   */
  async getHostRooms(hostId: string, filters: {
    status?: string;
    page?: number;
    limit?: number;
  }) {
    const { status, page = 1, limit = 20 } = filters;
    const skip = (page - 1) * limit;

    const where = {
      owner_id: parseInt(hostId),
      ...(status && { is_published: status === 'published' })
    };

    const [rooms, total] = await Promise.all([
      prisma.room.findMany({
        where,
        include: {
          RoomImage: true,
          Booking: {
            select: {
              id: true,
              status: true,
              check_in: true,
              check_out: true
            }
          }
        },
        orderBy: {
          created_at: 'desc'
        },
        skip,
        take: limit
      }),
      prisma.room.count({ where })
    ]);

    return {
      rooms,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Delete room
   */
  async deleteRoom(roomId: string, userId: string) {
    const room = await prisma.room.findUnique({
      where: { id: parseInt(roomId) }
    });

    if (!room) {
      throw new Error('Room not found');
    }

    // Authorization check
    if (room.owner_id !== parseInt(userId)) {
      throw new Error('Unauthorized to delete this room');
    }

    // Check if room has active bookings
    const activeBookings = await prisma.booking.count({
      where: {
        room_id: parseInt(roomId),
        status: {
          in: ['confirmed', 'checked_in']
        }
      }
    });

    if (activeBookings > 0) {
      throw new Error('Cannot delete room with active bookings');
    }

    await prisma.room.delete({
      where: { id: parseInt(roomId) }
    });

    // Log deletion
    await this.auditService.log({
      actorId: userId,
      actorRole: 'HOST',
      action: 'DELETE',
      targetType: 'room',
      targetId: roomId,
      metadata: { name: room.name },
      ipAddress: '',
      userAgent: ''
    });

    return { success: true };
  }

  /**
   * Search rooms
   */
  async searchRooms(filters: SearchRoomFilters) {
    const {
      query,
      location,
      checkIn,
      checkOut,
      guests,
      page = 1,
      limit = 20
    } = filters;

    const skip = (page - 1) * limit;

    const where: any = {
      is_active: true,
      is_published: true
    };

    // Text search
    if (query) {
      where.OR = [
        { name: { contains: query, mode: 'insensitive' } },
        { description: { contains: query, mode: 'insensitive' } },
        { address: { contains: query, mode: 'insensitive' } }
      ];
    }

    // Location search
    if (location) {
      where.OR = [
        ...(where.OR || []),
        { address: { contains: location, mode: 'insensitive' } }
      ];
    }

    // Capacity filter
    if (guests) {
      where.capacity = { gte: guests };
    }

    // Availability check
    if (checkIn && checkOut) {
      where.Booking = {
        none: {
          OR: [
            {
              check_in: { lte: checkIn },
              check_out: { gte: checkIn }
            },
            {
              check_in: { lte: checkOut },
              check_out: { gte: checkOut }
            }
          ]
        }
      };
    }

    const [rooms, total] = await Promise.all([
      prisma.room.findMany({
        where,
        include: {
          RoomImage: true,
          users: {
            select: {
              id: true,
              name: true
            }
          }
        },
        orderBy: {
          created_at: 'desc'
        },
        skip,
        take: limit
      }),
      prisma.room.count({ where })
    ]);

    return {
      rooms,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Get room availability
   */
  async getRoomAvailability(roomId: string, startDate: Date, endDate: Date) {
    const room = await prisma.room.findUnique({
      where: { id: parseInt(roomId) }
    });

    if (!room) {
      throw new Error('Room not found');
    }

    const blockedDates = await prisma.blockedDate.findMany({
      where: {
        room_id: parseInt(roomId),
        OR: [
          {
            start_date: { lte: startDate },
            end_date: { gte: startDate }
          },
          {
            start_date: { lte: endDate },
            end_date: { gte: endDate }
          }
        ]
      },
      orderBy: {
        start_date: 'asc'
      }
    });

    const bookings = await prisma.booking.findMany({
      where: {
        room_id: parseInt(roomId),
        status: {
          notIn: ['cancelled'] as const
        },
        OR: [
          {
            check_in: { lte: startDate },
            check_out: { gte: startDate }
          },
          {
            check_in: { lte: endDate },
            check_out: { gte: endDate }
          }
        ]
      },
      select: {
        id: true,
        check_in: true,
        check_out: true
      }
    });

    return {
      room,
      blockedDates: blockedDates.map((d: any) => ({
        id: d.id,
        startDate: d.start_date,
        endDate: d.end_date,
        notes: d.notes
      })),
      bookings
    };
  }
}
