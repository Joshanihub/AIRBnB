import { Request, Response } from 'express';
import prisma from '../config/db.js';
import logger from '../utils/logger.js';

export const getFeaturedContent = async (req: Request, res: Response) => {
  try {
    const content = await prisma.featuredContent.findMany({
      where: { is_active: true },
      orderBy: { created_at: 'desc' },
      take: parseInt(req.query.limit as string) || 10
    });
    res.json(content);
  } catch (error: any) {
    logger.error(`Get Featured Content Error: ${error.message}`);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const createFeaturedContent = async (req: Request, res: Response) => {
  const { title, description, image_url, price, rating, type } = req.body;
  try {
    const content = await prisma.featuredContent.create({
      data: { title, description, image_url, price, rating: rating ? parseFloat(rating) : null, type: type || 'room', updated_at: new Date() }
    });
    res.status(201).json(content);
  } catch (error: any) {
    logger.error(`Create Featured Content Error: ${error.message}`);
    res.status(400).json({ message: error.message });
  }
};

export const updateFeaturedContent = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { title, description, image_url, price, rating, type, is_active } = req.body;
  try {
    const content = await prisma.featuredContent.update({
      where: { id: parseInt(id) },
      data: { title, description, image_url, price, rating: rating ? parseFloat(rating) : null, type, is_active }
    });
    res.json(content);
  } catch (error: any) {
    logger.error(`Update Featured Content Error: ${error.message}`);
    res.status(400).json({ message: error.message });
  }
};

export const deleteFeaturedContent = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    await prisma.featuredContent.update({
      where: { id: parseInt(id) },
      data: { is_active: false }
    });
    res.json({ message: 'Featured content deactivated successfully' });
  } catch (error: any) {
    logger.error(`Delete Featured Content Error: ${error.message}`);
    res.status(400).json({ message: error.message });
  }
};
