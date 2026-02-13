import { Request, Response } from 'express';
import { PrismaClient, BookingStatus } from '@prisma/client';
import logger from '../utils/logger.js';
import prisma from '../config/db.js';

/**
 * Verifies if the user has an active booking for the room to allow IOT control
 */
const verifyGuestAccess = async (user_id: number, room_id: number) => {
  const booking = await prisma.booking.findFirst({
    where: {
      user_id,
      room_id,
      status: { in: [BookingStatus.confirmed, BookingStatus.checked_in] }, // Only confirmed/checked_in allowed
      check_in: { lte: new Date() },
      check_out: { gte: new Date() }
    }
  });
  return !!booking;
};

export const updateSmartLock = async (req: Request, res: Response) => {
  const { id: room_id } = req.params;
  const { action } = req.body; // 'lock' or 'unlock'
  const user_id = (req as any).user.id;

  try {
    const hasAccess = await verifyGuestAccess(user_id, parseInt(room_id));
    if (!hasAccess) return res.status(403).json({ message: "Access denied. No active booking found." });

    const room = await prisma.room.update({
      where: { id: parseInt(room_id) },
      data: { smart_lock_status: action === 'lock' ? 'locked' : 'unlocked' }
    });

    logger.info(`IOT: Room ${room_id} ${action}ed by User ${user_id}`);
    res.json({ message: `Door ${action}ed successfully`, status: room.smart_lock_status });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const updateClimate = async (req: Request, res: Response) => {
  const { id: room_id } = req.params;
  const { temp } = req.body;
  const user_id = (req as any).user.id;

  try {
    const hasAccess = await verifyGuestAccess(user_id, parseInt(room_id));
    if (!hasAccess) return res.status(403).json({ message: "Access denied" });

    const room = await prisma.room.update({
      where: { id: parseInt(room_id) },
      data: { climate_temp: temp }
    });

    res.json({ message: "Temperature updated", temp: room.climate_temp });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const toggleLights = async (req: Request, res: Response) => {
  const { id: room_id } = req.params;
  const { status } = req.body; // 'on' or 'off'
  const user_id = (req as any).user.id;

  try {
    const hasAccess = await verifyGuestAccess(user_id, parseInt(room_id));
    if (!hasAccess) return res.status(403).json({ message: "Access denied" });

    const room = await prisma.room.update({
      where: { id: parseInt(room_id) },
      data: { lights_status: status }
    });

    res.json({ message: "Lights updated", status: room.lights_status });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
