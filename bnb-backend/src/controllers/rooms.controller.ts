import { Response, NextFunction } from 'express';
import roomsService, { CreateRoomInput, UpdateRoomInput } from '../services/rooms.service.js';
import { AuthRequest } from '../middleware/auth.middleware.js';
import logger from '../utils/logger.js';
import { aiService } from '../services/ai.service.js';

/**
 * Create a new room
 * POST /api/v1/rooms
 */
export const createRoom = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    const roomData: CreateRoomInput = req.body;
    const room = await roomsService.createRoom(roomData, req.user.id);

    res.status(201).json({
      success: true,
      data: room,
      message: 'Room created successfully',
    });
  } catch (err: any) {
    logger.error(`Create room error: ${err.message}`);

    if (err.message.includes('Invalid') || err.message.includes('required')) {
      res.status(400).json({ message: err.message });
    } else {
      res.status(500).json({ message: 'Failed to create room', error: err.message });
    }
  }
};

/**
 * Get a specific room
 * GET /api/v1/rooms/:id
 */
export const getRoom = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const roomId = req.params.id;

    if (!roomId) {
      res.status(400).json({ message: 'Invalid room ID' });
      return;
    }

    const room = await roomsService.getRoom(roomId);

    res.status(200).json({
      success: true,
      data: room,
    });
  } catch (err: any) {
    logger.error(`Get room error: ${err.message}`);

    if (err.message.includes('not found')) {
      res.status(404).json({ message: err.message });
    } else {
      res.status(500).json({ message: 'Failed to retrieve room', error: err.message });
    }
  }
};

/**
 * Get host's rooms
 * GET /api/v1/rooms/host/my-rooms
 */
export const getHostRooms = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    const published = req.query.published ? req.query.published === 'true' : undefined;
    const rooms = await roomsService.getHostRooms(req.user.id, published);

    res.status(200).json({
      success: true,
      data: rooms,
      count: rooms.length,
    });
  } catch (err: any) {
    logger.error(`Get host rooms error: ${err.message}`);
    res.status(500).json({ message: 'Failed to retrieve rooms', error: err.message });
  }
};

/**
 * Update a room
 * PATCH /api/v1/rooms/:id
 */
export const updateRoom = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    const roomId = req.params.id;

    if (!roomId) {
      res.status(400).json({ message: 'Invalid room ID' });
      return;
    }

    const roomData: UpdateRoomInput = req.body;
    const updatedRoom = await roomsService.updateRoom(roomId, roomData, req.user.id);

    res.status(200).json({
      success: true,
      data: updatedRoom,
      message: 'Room updated successfully',
    });
  } catch (err: any) {
    logger.error(`Update room error: ${err.message}`);

    if (err.message.includes('Unauthorized')) {
      res.status(403).json({ message: err.message });
    } else if (err.message.includes('not found')) {
      res.status(404).json({ message: err.message });
    } else if (err.message.includes('Invalid')) {
      res.status(400).json({ message: err.message });
    } else {
      res.status(500).json({ message: 'Failed to update room', error: err.message });
    }
  }
};

/**
 * Delete a room
 * DELETE /api/v1/rooms/:id
 */
export const deleteRoom = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    const roomId = req.params.id;

    if (!roomId) {
      res.status(400).json({ message: 'Invalid room ID' });
      return;
    }

    await roomsService.deleteRoom(roomId, req.user.id);

    res.status(200).json({
      success: true,
      message: 'Room deleted successfully',
    });
  } catch (err: any) {
    logger.error(`Delete room error: ${err.message}`);

    if (err.message.includes('Unauthorized')) {
      res.status(403).json({ message: err.message });
    } else if (err.message.includes('not found')) {
      res.status(404).json({ message: err.message });
    } else if (err.message.includes('Cannot delete')) {
      res.status(409).json({ message: err.message });
    } else {
      res.status(500).json({ message: 'Failed to delete room', error: err.message });
    }
  }
};

/**
 * Publish a room
 * POST /api/v1/rooms/:id/publish
 */
export const publishRoom = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    const roomId = req.params.id;

    if (!roomId) {
      res.status(400).json({ message: 'Invalid room ID' });
      return;
    }

    const updatedRoom = await roomsService.publishRoom(roomId, true, req.user.id);

    res.status(200).json({
      success: true,
      data: updatedRoom,
      message: 'Room published successfully',
    });
  } catch (err: any) {
    logger.error(`Publish room error: ${err.message}`);

    if (err.message.includes('Unauthorized')) {
      res.status(403).json({ message: err.message });
    } else if (err.message.includes('not found')) {
      res.status(404).json({ message: err.message });
    } else {
      res.status(400).json({ message: err.message });
    }
  }
};

/**
 * Unpublish a room
 * POST /api/v1/rooms/:id/unpublish
 */
export const unpublishRoom = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    const roomId = req.params.id;

    if (!roomId) {
      res.status(400).json({ message: 'Invalid room ID' });
      return;
    }

    const updatedRoom = await roomsService.publishRoom(roomId, false, req.user.id);

    res.status(200).json({
      success: true,
      data: updatedRoom,
      message: 'Room unpublished successfully',
    });
  } catch (err: any) {
    logger.error(`Unpublish room error: ${err.message}`);

    if (err.message.includes('Unauthorized')) {
      res.status(403).json({ message: err.message });
    } else if (err.message.includes('not found')) {
      res.status(404).json({ message: err.message });
    } else {
      res.status(400).json({ message: err.message });
    }
  }
};

/**
 * Search rooms
 * GET /api/v1/rooms/search
 */
export const searchRooms = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { rooms, total } = await roomsService.searchRooms({
      location: req.query.location as string,
      price_min: req.query.price_min ? Number(req.query.price_min) : undefined,
      price_max: req.query.price_max ? Number(req.query.price_max) : undefined,
      capacity: req.query.capacity ? Number(req.query.capacity) : undefined,
      check_in: req.query.check_in as string,
      check_out: req.query.check_out as string,
      is_eco: req.query.is_eco === 'true',
      limit: req.query.limit ? Number(req.query.limit) : 20,
      offset: req.query.offset ? Number(req.query.offset) : 0,
    });

    res.status(200).json({
      success: true,
      data: rooms,
      total,
      count: rooms.length,
    });
  } catch (err: any) {
    logger.error(`Search rooms error: ${err.message}`);
    res.status(400).json({ message: err.message });
  }
};

/**
 * Add room image
 * POST /api/v1/rooms/:id/images
 */
export const addRoomImage = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    const roomId = req.params.id;
    const { image_url, is_primary } = req.body;

    if (!roomId) {
      res.status(400).json({ message: 'Invalid room ID' });
      return;
    }

    if (!image_url) {
      res.status(400).json({ message: 'image_url is required' });
      return;
    }

    const image = await roomsService.addRoomImage(roomId, image_url, is_primary || false, req.user.id);

    res.status(201).json({
      success: true,
      data: image,
      message: 'Image added successfully',
    });
  } catch (err: any) {
    logger.error(`Add room image error: ${err.message}`);

    if (err.message.includes('Unauthorized')) {
      res.status(403).json({ message: err.message });
    } else if (err.message.includes('not found')) {
      res.status(404).json({ message: err.message });
    } else {
      res.status(500).json({ message: 'Failed to add image', error: err.message });
    }
  }
};

/**
 * Delete room image
 * DELETE /api/v1/rooms/images/:imageId
 */
export const deleteRoomImage = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    const imageId = req.params.imageId;

    if (!imageId || imageId.trim() === '') {
      res.status(400).json({ message: 'Invalid image ID' });
      return;
    }

    await roomsService.deleteRoomImage(imageId, req.user.id);

    res.status(200).json({
      success: true,
      message: 'Image deleted successfully',
    });
  } catch (err: any) {
    logger.error(`Delete room image error: ${err.message}`);

    if (err.message.includes('Unauthorized')) {
      res.status(403).json({ message: err.message });
    } else if (err.message.includes('not found')) {
      res.status(404).json({ message: err.message });
    } else {
      res.status(500).json({ message: 'Failed to delete image', error: err.message });
    }
  }
};
/**
 * Search rooms using AI (Natural Language)
 * POST /api/v1/rooms/ai-search
 */
export const aiSearchRooms = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { query } = req.body;
    
    if (!query) {
      res.status(400).json({ message: 'Search query is required' });
      return;
    }

    // Parse the query using AI
    const aiParams = await aiService.parseSearchQuery(query);

    // Map AI params to room search filters
    const filters = {
      location: aiParams.location,
      price_min: aiParams.min_price,
      price_max: aiParams.max_price,
      capacity: aiParams.bedrooms ? aiParams.bedrooms * 2 : undefined, // Simple heuristic
      bedrooms: aiParams.bedrooms,
      category: aiParams.category,
      property_type: aiParams.property_type,
      amenities: aiParams.amenities,
    };

    // Search rooms based on AI extracted filters
    const { rooms, total } = await roomsService.searchRooms(filters);

    res.status(200).json({
      success: true,
      data: rooms,
      count: rooms.length,
      total,
      ai_filters: aiParams // Send back what the AI extracted
    });
  } catch (err: any) {
    logger.error(`AI search rooms error: ${err.message}`);
    res.status(500).json({ message: 'Failed to perform AI search', error: err.message });
  }
};

/**
 * Get featured rooms
 * GET /api/v1/rooms/featured
 */
export const getFeaturedRooms = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
    const rooms = await roomsService.getFeaturedRooms(limit);
    res.status(200).json({ success: true, data: rooms });
  } catch (err: any) {
    logger.error(`Get featured rooms error: ${err.message}`);
    res.status(500).json({ message: 'Failed to retrieve featured rooms', error: err.message });
  }
};

/**
 * Get all amenities
 * GET /api/v1/rooms/amenities
 */
export const getAmenities = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const amenities = await roomsService.getAmenities();
    res.status(200).json({ success: true, data: amenities });
  } catch (err: any) {
    logger.error(`Get amenities error: ${err.message}`);
    res.status(500).json({ message: 'Failed to retrieve amenities', error: err.message });
  }
};
