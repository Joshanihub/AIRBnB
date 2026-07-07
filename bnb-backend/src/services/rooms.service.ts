import supabaseAdmin from '../config/supabase.js';
import logger from '../utils/logger.js';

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
  async createRoom(input: CreateRoomInput, hostId: string): Promise<any> {
    try {
      this.validateRoomInput(input);

      if (!input.title) {
        throw new Error('Room title is required');
      }

      if (input.price_per_night === undefined) {
        throw new Error('Price per night is required');
      }

      // Create the room
      const { data: room, error } = await supabaseAdmin
        .from('rooms')
        .insert({
          host_id: hostId,
          title: input.title,
          description: input.description || null,
          price_per_night: input.price_per_night,
          category: input.category || 'APARTMENT',
          max_guests: input.max_guests || 2,
          bedrooms: input.bedrooms || 1,
          beds: input.beds || 1,
          baths: input.baths || 1,
          location: input.location || '',
          latitude: input.latitude || null,
          longitude: input.longitude || null,
          currency: input.currency || 'KES',
          status: input.status || 'DRAFT',
          instant_book: input.instant_book || false,
          minimum_nights: input.minimum_nights || 1,
          weekend_rate: input.weekend_rate || null,
        })
        .select('*')
        .single();

      if (error) {
        throw error;
      }

      logger.info(`Room created: ID=${room.id}, Host=${hostId}`);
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
      let query = supabaseAdmin
        .from('rooms')
        .select(
          `
          *,
          host:profiles!host_id(id, full_name, avatar_url),
          reviews(id, rating, comment, user_id)
        `
        )
        .eq('id', roomId);

      if (includeImages) {
        query = query.select(
          `
          *,
          host:profiles!host_id(id, full_name, avatar_url),
          reviews(id, rating, comment, user_id),
          images:room_images(id, url, is_primary)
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
  async getHostRooms(hostId: string, published?: boolean): Promise<any[]> {
    try {
      let query = supabaseAdmin
        .from('rooms')
        .select(`
          *,
          images:room_images(id, url, is_primary),
          bookings(id, status, check_in, check_out)
        `)
        .eq('host_id', hostId)
        .order('created_at', { ascending: false });

      if (published !== undefined) {
        query = query.eq('status', published ? 'PUBLISHED' : 'DRAFT');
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
  async updateRoom(roomId: string, input: UpdateRoomInput, hostId: string): Promise<any> {
    try {
      this.validateRoomInput(input);

      // Verify ownership
      const { data: room, error: getError } = await supabaseAdmin
        .from('rooms')
        .select('id, host_id')
        .eq('id', roomId)
        .single();

      if (getError || !room) {
        throw new Error(`Room ${roomId} not found`);
      }

      if (room.host_id !== hostId) {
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
  async deleteRoom(roomId: string, hostId: string): Promise<void> {
    try {
      // Verify ownership
      const { data: room, error: getError } = await supabaseAdmin
        .from('rooms')
        .select('id, host_id')
        .eq('id', roomId)
        .single();

      if (getError || !room) {
        throw new Error(`Room ${roomId} not found`);
      }

      if (room.host_id !== hostId) {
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
  async publishRoom(roomId: string, publish: boolean, hostId: string): Promise<any> {
    try {
      // Verify ownership
      const { data: room, error: getError } = await supabaseAdmin
        .from('rooms')
        .select('id, host_id, status')
        .eq('id', roomId)
        .single();

      if (getError || !room) {
        throw new Error(`Room ${roomId} not found`);
      }

      if (room.host_id !== hostId) {
        throw new Error('Unauthorized: You do not own this room');
      }

      if (room.status === 'BANNED' && publish) {
        throw new Error('Cannot publish a banned room.');
      }

      const { data: updatedRoom, error } = await supabaseAdmin
        .from('rooms')
        .update({
          status: publish ? 'PUBLISHED' : 'DRAFT',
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
    category?: string;
    property_type?: string;
    bedrooms?: number;
    amenities?: string[];
  }): Promise<{ rooms: any[]; total: number }> {
    try {
      let query = supabaseAdmin
        .from('rooms')
        .select('*, host:profiles!host_id(id, full_name, avatar_url), images:room_images(url, is_primary)', {
          count: 'exact',
        })
        .eq('status', 'PUBLISHED')
        .order('created_at', { ascending: false });

      if (filters.location) {
        query = query.ilike('location', `%${filters.location}%`);
      }

      if (filters.price_min) {
        query = query.gte('price_per_night', filters.price_min);
      }

      if (filters.price_max) {
        query = query.lte('price_per_night', filters.price_max);
      }

      if (filters.capacity) {
        query = query.gte('max_guests', filters.capacity);
      }

      if (filters.is_eco) {
        query = query.eq('is_eco', true);
      }

      if (filters.category) {
        query = query.eq('category', filters.category);
      }

      if (filters.property_type) {
        query = query.ilike('property_type', `%${filters.property_type}%`);
      }

      if (filters.bedrooms) {
        query = query.gte('bedrooms', filters.bedrooms);
      }

      if (filters.amenities && filters.amenities.length > 0) {
        // Use contains operator for JSONB array
        query = query.contains('amenities', filters.amenities);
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
  async addRoomImage(roomId: string, imageUrl: string, isPrimary: boolean = false, hostId?: string): Promise<any> {
    try {
      // Verify room exists and ownership if hostId is provided
      if (hostId) {
        const { data: room, error: getError } = await supabaseAdmin
          .from('rooms')
          .select('id, host_id')
          .eq('id', roomId)
          .single();

        if (getError || !room) {
          throw new Error(`Room ${roomId} not found`);
        }

        if (room.host_id !== hostId) {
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
          url: imageUrl,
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
  async deleteRoomImage(imageId: string, hostId: string): Promise<void> {
    try {
      // Verify ownership through room relationship
      const { data: image, error: getError } = await supabaseAdmin
        .from('room_images')
        .select('id, room_id, rooms(host_id)')
        .eq('id', imageId)
        .single();

      if (getError || !image) {
        throw new Error(`Image ${imageId} not found`);
      }

      const room = image.rooms as any;
      if (room.host_id !== hostId) {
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

  /**
   * Get featured rooms
   */
  async getFeaturedRooms(limit: number = 50): Promise<any[]> {
    try {
      const { data, error } = await supabaseAdmin
        .from('Room')
        .select(`
          *,
          host:host_id(*),
          room_images(*)
        `)
        .eq('is_active', true)
        .eq('is_published', true)
        .order('rating', { ascending: false })
        .limit(limit);

      if (error) {
        throw error;
      }

      return (data || []) as any[];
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
      const { data, error } = await supabaseAdmin
        .from('amenities')
        .select('*')
        .order('name');

      if (error) {
        throw error;
      }

      return data || [];
    } catch (err) {
      logger.error(`Get amenities failed: ${err}`);
      throw err;
    }
  }
}

export default new RoomsService();
