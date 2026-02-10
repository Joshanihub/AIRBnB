import { Request, Response } from 'express';
import { Role } from '@prisma/client';
import * as roomsController from '../controllers/rooms.controller.js';

// Mock winston
jest.mock('winston', () => ({
  createLogger: jest.fn(() => ({
    error: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
    add: jest.fn(),
  })),
  format: {
    combine: jest.fn(),
    timestamp: jest.fn(),
    json: jest.fn(),
    colorize: jest.fn(),
    simple: jest.fn(),
  },
  transports: {
    File: jest.fn(),
    Console: jest.fn(),
  },
}));

// Mock logger
jest.mock('../utils/logger.js', () => ({
  default: {
    error: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
  },
}));

// Mock dependencies
jest.mock('../config/db.js', () => ({
  __esModule: true,
  default: {
    room: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
      count: jest.fn(),
    },
    roomImage: {
      findMany: jest.fn(),
      createMany: jest.fn(),
    },
    subscription: {
      findFirst: jest.fn(),
    },
    user: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
  },
}));

const mockPrisma = jest.mocked(require('../config/db.js').default);

describe('Rooms Controller', () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;

  beforeEach(() => {
    mockReq = {};
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    } as any;
    jest.clearAllMocks();
  });

  describe('createRoom', () => {
    it('should create a room successfully for a host', async () => {
      mockReq.body = {
        name: 'Test Room',
        description: 'A nice room',
        price_per_night: 100,
        capacity: 2,
        bedrooms: 1,
        beds: 1,
        baths: 1,
        address: '123 Test St',
      };
      (mockReq as any).user = { id: 1, role: Role.HOST };

      mockPrisma.room.count.mockResolvedValue(0);
      mockPrisma.subscription.findFirst.mockResolvedValue({
        user_id: 1,
        status: 'ACTIVE',
        Plan: { name: 'STARTER' },
      });
      mockPrisma.room.create.mockResolvedValue({
        id: 1,
        owner_id: 1,
        name: 'Test Room',
        is_published: false,
      });

      await roomsController.createRoom(mockReq as Request, mockRes as Response);

      expect(mockPrisma.room.create).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 1,
          name: 'Test Room',
        })
      );
    });

    it('should return error if user is not a host', async () => {
      mockReq.body = {
        name: 'Test Room',
        description: 'A nice room',
        price_per_night: 100,
        capacity: 2,
        bedrooms: 1,
        beds: 1,
        baths: 1,
        address: '123 Test St',
      };
      (mockReq as any).user = { id: 1, role: Role.CLIENT };

      await roomsController.createRoom(mockReq as Request, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(403);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: 'Only hosts can create rooms',
      });
    });

    // Property limit check is now handled by middleware at route level
    // This test is removed as controller no longer performs this check
  });

  describe('getAllRooms', () => {
    it('should return all published rooms', async () => {
      const mockRooms = [
        { id: 1, name: 'Room 1', is_published: true, users: { id: 1, name: 'Host' } },
      ];

      mockPrisma.room.findMany.mockResolvedValue(mockRooms);

      await roomsController.getAllRooms(mockReq as Request, mockRes as Response);

      expect(mockPrisma.room.findMany).toHaveBeenCalledWith({
        where: { is_published: true },
        include: {
          users: { select: { id: true, name: true } },
        },
      });
      expect(mockRes.json).toHaveBeenCalledWith(mockRooms);
    });
  });

  describe('getRoomById', () => {
    it('should return room by id', async () => {
      mockReq.params = { id: '1' };

      const mockRoom = { id: 1, name: 'Room 1', users: { id: 1, name: 'Host' } };

      mockPrisma.room.findUnique.mockResolvedValue(mockRoom);

      await roomsController.getRoomById(mockReq as Request, mockRes as Response);

      expect(mockPrisma.room.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
        include: {
          users: { select: { id: true, name: true, trust_score: true, is_verified: true, is_superhost: true } },
        },
      });
      expect(mockRes.json).toHaveBeenCalledWith(mockRoom);
    });

    it('should return 404 if room not found', async () => {
      mockReq.params = { id: '1' };

      mockPrisma.room.findUnique.mockResolvedValue(null);

      await roomsController.getRoomById(mockReq as Request, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({ message: 'Room not found' });
    });
  });

  describe('updateRoom', () => {
    it('should update room successfully', async () => {
      mockReq.params = { id: '1' };
      mockReq.body = { name: 'Updated Room' };
      (mockReq as any).user = { id: 1 };

      const mockRoom = { id: 1, owner_id: 1 };
      const updatedRoom = { id: 1, name: 'Updated Room' };

      mockPrisma.room.findFirst.mockResolvedValue(mockRoom);
      mockPrisma.room.update.mockResolvedValue(updatedRoom);

      await roomsController.updateRoom(mockReq as Request, mockRes as Response);

      expect(mockPrisma.room.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { name: 'Updated Room' },
      });
      expect(mockRes.json).toHaveBeenCalledWith(updatedRoom);
    });

    it('should return 404 if room not found or unauthorized', async () => {
      mockReq.params = { id: '1' };
      (mockReq as any).user = { id: 1 };

      mockPrisma.room.findFirst.mockResolvedValue(null);

      await roomsController.updateRoom(mockReq as Request, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({ message: 'Room not found or unauthorized' });
    });
  });

  describe('deleteRoom', () => {
    it('should unpublish room successfully', async () => {
      mockReq.params = { id: '1' };
      (mockReq as any).user = { id: 1 };

      const mockRoom = { id: 1, owner_id: 1 };

      mockPrisma.room.findFirst.mockResolvedValue(mockRoom);
      mockPrisma.room.update.mockResolvedValue({ ...mockRoom, is_published: false });

      await roomsController.deleteRoom(mockReq as Request, mockRes as Response);

      expect(mockPrisma.room.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { is_published: false },
      });
      expect(mockRes.json).toHaveBeenCalledWith({ message: 'Room has been unpublished.' });
    });
  });

  describe('publishRoom', () => {
    it('should publish room successfully', async () => {
      mockReq.params = { id: '1' };
      (mockReq as any).user = { id: 1 };

      const mockRoom = { id: 1, owner_id: 1 };
      const mockImages = [{ id: 1, room_id: 1 }];
      const updatedRoom = { ...mockRoom, is_published: true };

      mockPrisma.room.findFirst.mockResolvedValue(mockRoom);
      mockPrisma.roomImage.findMany.mockResolvedValue(mockImages);
      mockPrisma.room.update.mockResolvedValue(updatedRoom);

      await roomsController.publishRoom(mockReq as Request, mockRes as Response);

      expect(mockPrisma.room.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { is_published: true, published_at: expect.any(Date) },
      });
      expect(mockRes.json).toHaveBeenCalledWith(updatedRoom);
    });

    it('should return error if no images', async () => {
      mockReq.params = { id: '1' };
      (mockReq as any).user = { id: 1 };

      const mockRoom = { id: 1, owner_id: 1 };

      mockPrisma.room.findFirst.mockResolvedValue(mockRoom);
      mockPrisma.roomImage.findMany.mockResolvedValue([]);

      await roomsController.publishRoom(mockReq as Request, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ message: 'Room must have at least one image to publish' });
    });
  });

  describe('becomeOwner', () => {
    it('should upgrade user to host', async () => {
      (mockReq as any).user = { id: 1 };
      mockReq.body = { business_name: 'Test Business', business_phone: '1234567890' };

      const mockUser = { id: 1, role: Role.CLIENT };
      const updatedUser = { ...mockUser, role: Role.HOST };

      mockPrisma.user.findUnique.mockResolvedValue(mockUser);
      mockPrisma.user.update.mockResolvedValue(updatedUser);

      await roomsController.becomeOwner(mockReq as Request, mockRes as Response);

      expect(mockPrisma.user.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { role: Role.HOST },
      });
      expect(mockRes.json).toHaveBeenCalledWith({
        message: 'User upgraded to host successfully.',
        user: updatedUser,
      });
    });

    it('should return error if user already host', async () => {
      (mockReq as any).user = { id: 1 };
      mockReq.body = { business_name: 'Test Business', business_phone: '1234567890' };

      const mockUser = { id: 1, role: Role.HOST };

      mockPrisma.user.findUnique.mockResolvedValue(mockUser);

      await roomsController.becomeOwner(mockReq as Request, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ message: 'User is already a host' });
    });
  });
});
