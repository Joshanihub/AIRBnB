import { Request, Response } from 'express';
import prisma from '../config/db.js';
import logger from '../utils/logger.js';

export const getAmenities = async (req: Request, res: Response) => {
  try {
    const amenities = await prisma.roomAmenity.findMany({
      where: { },
      orderBy: { name: 'asc' }
    });
    res.json(amenities);
  } catch (error: any) {
    logger.error(`Get Amenities Error: ${error.message}`);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const createAmenity = async (req: Request, res: Response) => {
  const { name } = req.body;
  try {
    const amenity = await prisma.roomAmenity.create({
      data: { name }
    });
    res.status(201).json(amenity);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const updateAmenity = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { name } = req.body;
  try {
    const amenity = await prisma.roomAmenity.update({
      where: { id: parseInt(id) },
      data: { name }
    });
    res.json(amenity);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteAmenity = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    await prisma.roomAmenity.delete({
      where: { id: parseInt(id) }
    });
    res.json({ message: 'Amenity deleted' });
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};
