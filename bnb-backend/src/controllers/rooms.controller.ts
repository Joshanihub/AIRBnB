import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import logger from '../utils/logger';
import prisma from '../config/db';

const MAX_IMAGES = 5;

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
      include: { images: true, services: { include: { service: true } } },
      orderBy: { created_at: 'desc' }
    });
    res.json(rooms);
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
        owner: { select: { name: true, business_name: true, email: true, phone: true } }
      }
    });
    if (!room) return res.status(404).json({ message: "Room not found" });
    res.json(room);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const createRoom = async (req: Request, res: Response) => {
  const { name, description, price_per_night, capacity, address, images } = req.body;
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
        price_per_night: parseInt(price_per_night),
        capacity: parseInt(capacity),
        address,
        test_session_id: (req as any).test_session_id,
        images: {
          create: images?.map((url: string, index: number) => ({
            image_url: url,
            is_primary: index === 0
          }))
        }
      }
    });

    await prisma.auditLog.create({
      data: { user_id: owner_id, action: 'CREATE', entity: 'room', entity_id: room.id }
    });

    res.status(201).json(room);
  } catch (error: any) {
    logger.error('Create Room Error: ' + error.message);
    res.status(500).json({ message: "Failed to create room" });
  }
};

export const publishRoom = async (req: Request, res: Response) => {
  const { id } = req.params;
  const owner_id = (req as any).user.id;

  try {
    const room = await prisma.room.findUnique({ where: { id: parseInt(id) } });
    if (!room || room.owner_id !== owner_id) return res.status(403).json({ message: "Unauthorized" });

    const updated = await prisma.room.update({
      where: { id: parseInt(id) },
      data: { is_published: true, published_at: new Date() }
    });

    await prisma.auditLog.create({
      data: { user_id: owner_id, action: 'PUBLISH', entity: 'room', entity_id: updated.id }
    });

    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const becomeOwner = async (req: Request, res: Response) => {
  const user_id = (req as any).user.id;
  const { business_name, business_phone } = req.body;

  try {
    const user = await prisma.user.update({
      where: { id: user_id },
      data: {
        role: 'admin',
        business_name,
        business_phone
      }
    });
    res.json({ message: "Success", user });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
