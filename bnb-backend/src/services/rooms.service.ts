import supabaseAdmin from '../config/supabase.js';
import logger from '../utils/logger.js';

export interface CreateRoomInput {
  name: string;
  description?: string;
  about_space?: string;
  price_per_night: number;
  capacity?: number;
  bedrooms?: number;
  beds?: number;
  baths?: number;
  address?: string;
  latitude?: number;
  longitude?: number;
  house_rules?: Record<string, any>;
  cancellation_policy?: string;
  is_eco?: boolean;
  self_check_in?: boolean;
}

export interface UpdateRoomInput {
  name?: string;
  description?: string;
  about_space?: string;
  price_per_night?: number;
  capacity?: number;
  bedrooms?: number;
  beds?: number;
  baths?: number;
  address?: string;
  latitude?: number;
  longitude?: number;
  house_rules?: Record<string, any>;
  cancellation_policy?: string;
  is_eco?: boolean;
  self_check_in?: boolean;
  is_active?: boolean;
}

class RoomsService {
  /**
   * Validate room input
   */
  private validateRoomInput(input: CreateRoomInput | UpdateRoomInput): void {
    if ('name' in input && input.name) {
      if (input.name.length < 3) {
        throw new Error('Room name must be at least 3 characters');
      }
      if (input.name.length > 150) {
        throw new Error('Room name cannot exceed 150 characters');
      }
    }

    if ('price_per_night' in input && input.price_per_night !== undefined) {
      if (input.price_per_night < 0) {
        throw new Error('Price per night must be non-negative');
      }
    }

    if ('capacity' in input && input.capacity !== undefined) {
      if (input.capacity < 1 || input.capacity > 100) {
        throw new Error('Capacity must be between 1 and 100');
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
  async createRoom(input: CreateRoomInput, ownerId: number): Promise<any> {
    try {
      this.validateRoomInput(input);

      if (!input.name) {
        throw new Error('Room name is required');
      }

      if (input.price_per_night === undefined) {
        throw new Error('Price per night is required');
      }

      // Create the room
      const { data: room, error } = await supabaseAdmin
        .from('rooms')
        .insert({
          owner_id: ownerId,
          name: input.name,
          description: input.description || null,
          about_space: input.about_space || null,
          price_per_night: input.price_per_night,
          capacity: input.capacity || 2,
          bedrooms: input.bedrooms || 1,
          beds: input.beds || 1,
          baths: input.baths || 1,
          address: input.address || null,
          latitude: input.latitude || null,
          longitude: input.longitude || null,
          house_rules: input.house_rules || null,
          cancellation_policy: input.cancellation_policy || null,
          is_eco: input.is_eco || false,
          self_check_in: input.self_check_in || false,
          is_active: true,
          is_published: false,
        })
        .select('*')
        .single();

      if (error) {
        throw error;
      }

      logger.info(`Room created: ID=${room.id}, Owner=${ownerId}`);
      return room;
    } catch (err) {
      logger.error(`Create room failed: ${err}`);
      throw err;
    }
  }

  /**
   * Get room by ID
   */
  async getRoom(roomId: number, includeImages: boolean = true): Promise<any> {
    try {
      let query = supabaseAdmin
        .from('rooms')
        .select(
          `
          *,
          owner:users!rooms_owner_id_fkey(id, name, email, profile_picture_url),
          reviews(id, rating, comment, user_id)
        `
        )
        .eq('id', roomId);

      if (includeImages) {
        query = query.select(
          `
          *,
          owner:users!rooms_owner_id_fkey(id, name, email, profile_picture_url),
          reviews(id, rating, comment, user_id),
          images:room_images(id, image_url, is_primary)
        `
        );
      }

      const { data: room, error } = await query.single();

      if (error || !room) {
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
  async getHostRooms(hostId: number, published?: boolean): Promise<any[]> {
    try {
      let query = supabaseAdmin
        .from('rooms')
        .select(`
          *,
          images:room_images(id, image_url, is_primary),
          bookings(id, status, check_in, check_out)
        `)
        .eq('owner_id', hostId)
        .order('created_at', { ascending: false });

      if (published !== undefined) {
        query = query.eq('is_published', published);
      }

      const { data: rooms, error } = await query;

      if (error) {
        throw error;
      }

      return rooms || [];
    } catch (err) {
      logger.error(`Get host rooms failed: ${err}`);
      throw err;
    }
  }

  /**
   * Update room
   */
  async updateRoom(roomId: number, input: UpdateRoomInput, ownerId: number): Promise<any> {
    try {
      this.validateRoomInput(input);

      // Verify ownership
      const { data: room, error: getError } = await supabaseAdmin
        .from('rooms')
        .select('id, owner_id')
        .eq('id', roomId)
        .single();

      if (getError || !room) {
        throw new Error(`Room ${roomId} not found`);
      }

      if (room.owner_id !== ownerId) {
        throw new Error('Unauthorized: You do not own this room');
      }

      // Update room
      const { data: updatedRoom, error } = await supabaseAdmin
        .from('rooms')
        .update(input)
        .eq('id', roomId)
        .select('*')
        .single();

      if (error) {
        throw error;
      }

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
  async deleteRoom(roomId: number, ownerId: number): Promise<void> {
    try {
      // Verify ownership
      const { data: room, error: getError } = await supabaseAdmin
        .from('rooms')
        .select('id, owner_id')
        .eq('id', roomId)
        .single();

      if (getError || !room) {
        throw new Error(`Room ${roomId} not found`);
      }

      if (room.owner_id !== ownerId) {
        throw new Error('Unauthorized: You do not own this room');
      }

      // Check for active bookings
      const { data: activeBookings } = await supabaseAdmin
        .from('bookings')
        .select('id')
        .eq('room_id', roomId)
        .in('status', ['pending', 'confirmed', 'checked_in']);

      if (activeBookings && activeBookings.length > 0) {
        throw new Error('Cannot delete room with active bookings');
      }

      // Delete associated images
      await supabaseAdmin.from('room_images').delete().eq('room_id', roomId);

      // Delete room
      const { error } = await supabaseAdmin.from('rooms').delete().eq('id', roomId);

      if (error) {
        throw error;
      }

      logger.info(`Room deleted: ID=${roomId}`);
    } catch (err) {
      logger.error(`Delete room failed: ${err}`);
      throw err;
    }
  }

  /**
   * Publish/unpublish a room
   */
  async publishRoom(roomId: number, publish: boolean, ownerId: number): Promise<any> {
    try {
      // Verify ownership
      const { data: room, error: getError } = await supabaseAdmin
        .from('rooms')
        .select('id, owner_id, is_active')
        .eq('id', roomId)
        .single();

      if (getError || !room) {
        throw new Error(`Room ${roomId} not found`);
      }

      if (room.owner_id !== ownerId) {
        throw new Error('Unauthorized: You do not own this room');
      }

      if (!room.is_active && publish) {
        throw new Error('Cannot publish an inactive room. Make sure all details are complete.');
      }

      const { data: updatedRoom, error } = await supabaseAdmin
        .from('rooms')
        .update({
          is_published: publish,
          published_at: publish ? new Date().toISOString() : null,
        })
        .eq('id', roomId)
        .select('*')
        .single();

      if (error) {
        throw error;
      }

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
  }): Promise<{ rooms: any[]; total: number }> {
    try {
      let query = supabaseAdmin
        .from('rooms')
        .select('*, owner:users!rooms_owner_id_fkey(id, name), images:room_images(image_url, is_primary)', {
          count: 'exact',
        })
        .eq('is_published', true)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (filters.location) {
        query = query.ilike('address', `%${filters.location}%`);
      }

      if (filters.price_min) {
        query = query.gte('price_per_night', filters.price_min);
      }

      if (filters.price_max) {
        query = query.lte('price_per_night', filters.price_max);
      }

      if (filters.capacity) {
        query = query.gte('capacity', filters.capacity);
      }

      if (filters.is_eco) {
        query = query.eq('is_eco', true);
      }

      const limit = filters.limit || 20;
      const offset = filters.offset || 0;

      query = query.range(offset, offset + limit - 1);

      const { data: rooms, error, count } = await query;

      if (error) {
        throw error;
      }

      return {
        rooms: rooms || [],
        total: count || 0,
      };
    } catch (err) {
      logger.error(`Search rooms failed: ${err}`);
      throw err;
    }
  }

  /**
   * Add room images
   */
  async addRoomImage(roomId: number, imageUrl: string, isPrimary: boolean = false, ownerId?: number): Promise<any> {
    try {
      // Verify room exists and ownership if ownerId is provided
      if (ownerId) {
        const { data: room, error: getError } = await supabaseAdmin
          .from('rooms')
          .select('id, owner_id')
          .eq('id', roomId)
          .single();

        if (getError || !room) {
          throw new Error(`Room ${roomId} not found`);
        }

        if (room.owner_id !== ownerId) {
          throw new Error('Unauthorized: You do not own this room');
        }
      }

      // If setting as primary, unset other primary images
      if (isPrimary) {
        await supabaseAdmin
          .from('room_images')
          .update({ is_primary: false })
          .eq('room_id', roomId);
      }

      // Add image
      const { data: image, error } = await supabaseAdmin
        .from('room_images')
        .insert({
          room_id: roomId,
          image_url: imageUrl,
          is_primary: isPrimary,
        })
        .select('*')
        .single();

      if (error) {
        throw error;
      }

      logger.info(`Room image added: RoomID=${roomId}, ImageID=${image.id}`);
      return image;
    } catch (err) {
      logger.error(`Add room image failed: ${err}`);
      throw err;
    }
  }

  /**
   * Delete room image
   */
  async deleteRoomImage(imageId: number, ownerId: number): Promise<void> {
    try {
      // Verify ownership through room relationship
      const { data: image, error: getError } = await supabaseAdmin
        .from('room_images')
        .select('id, room_id, rooms(owner_id)')
        .eq('id', imageId)
        .single();

      if (getError || !image) {
        throw new Error(`Image ${imageId} not found`);
      }

      const room = image.rooms as any;
      if (room.owner_id !== ownerId) {
        throw new Error('Unauthorized: You do not own this room');
      }

      // Delete image
      const { error } = await supabaseAdmin.from('room_images').delete().eq('id', imageId);

      if (error) {
        throw error;
      }

      logger.info(`Room image deleted: ImageID=${imageId}`);
    } catch (err) {
      logger.error(`Delete room image failed: ${err}`);
      throw err;
    }
  }
}

export default new RoomsService();
